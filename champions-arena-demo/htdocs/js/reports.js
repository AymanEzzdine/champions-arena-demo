const API_BASE = "api/reports/";
let currentReport = "tangibles";
let currentPage = 1;
let globalView = { level: "years", year: 0, month: 0, day: "", tangiblePage: 1, intangiblePage: 1 };
let requestNumber = 0;
let activeController = null;
let deleting = false;
let appliedFilters = {};
const byId = id => document.getElementById(id);
const format = value => Number(value || 0).toLocaleString();
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
const formatTime = value => escapeHtml(String(value || "").slice(11, 16));
const monthName = month => ["","January","February","March","April","May","June","July","August","September","October","November","December"][Number(month)];
const rowType = row => Number(row.is_gift) === 1 ? "Gift" : "Product";
const formatGift = row => row.gift_product ? row.gift_product + (row.gift_flavor ? " - " + row.gift_flavor : "") : "-";
function stockText(row) {
    if (row.current_stock == null) return "Unavailable";
    const stock = Number(row.current_stock), low = Number(row.low_stock_alert);
    return stock <= 0 ? "Out of stock" : low > 0 && stock <= low ? "Low: " + stock : format(stock);
}

function getFilters() {
    return {from: byId("filterFrom").value, to: byId("filterTo").value, search: byId("filterSearch").value.trim()};
}
function resetDateFilters() {
    byId("filterFrom").value = byId("filterFrom").defaultValue;
    byId("filterTo").value = byId("filterTo").defaultValue;
    byId("filterSearch").value = "";
}
function clearReportFilters() { resetDateFilters(); reloadCurrentReport(); }
function reloadCurrentReport() {
    if (currentReport === "global") {
        globalView.tangiblePage = globalView.intangiblePage = 1;
        return renderGlobal();
    }
    return selectReport(currentReport);
}
function loadTangibles() { return selectReport("tangibles"); }
function loadIntangibles() { return selectReport("intangibles"); }
function loadGlobal() {
    currentReport = "global";
    globalView = {level:"years", year:0, month:0, day:"", tangiblePage:1, intangiblePage:1};
    return renderGlobal();
}

function configureControls() {
    const global = currentReport === "global";
    byId("reportFilters").hidden = global;
    byId("reportHint").textContent = global
        ? "Choose a year, month and day. Each transaction table loads 50 records per page."
        : "Select a date range and Apply. Totals include every matching record, not just this page.";
    byId("reportSummary").innerHTML = "";
}
async function requestReport(endpoint, params, render) {
    const sequence = ++requestNumber;
    if (activeController) activeController.abort();
    activeController = new AbortController();
    const signal = activeController.signal;
    byId("output").innerHTML = '<p role="status">Loading report…</p>';
    try {
        const response = await fetch(API_BASE + endpoint + "?" + new URLSearchParams(params), {cache:"no-store", signal});
        const result = await response.json();
        if (sequence !== requestNumber) return;
        if (!response.ok || result.status !== "success") throw new Error(result.message || "Unable to load report.");
        render(result.data);
    } catch (error) {
        if (error.name === "AbortError" || sequence !== requestNumber) return;
        byId("output").innerHTML = '<p role="alert">' + escapeHtml(error.message) + '</p><button type="button" onclick="refreshReport()">Retry</button>';
    }
}
function selectReport(kind) {
    currentReport = kind;
    currentPage = 1;
    appliedFilters = getFilters();
    configureControls();
    if (!appliedFilters.from || !appliedFilters.to || appliedFilters.from > appliedFilters.to) {
        // Invalidate any in-flight request on invalid dates.
        ++requestNumber;
        if (activeController) activeController.abort();
        byId("output").textContent = "Please enter a valid From and To date.";
        return;
    }
    return renderSection();
}
function refreshReport() {
    return currentReport === "global" ? renderGlobal() : renderSection();
}
function renderSection() {
    configureControls();
    const kind = currentReport;
    return requestReport(kind === "tangibles" ? "tangible_report.php" : "intangible_report.php",
        {...appliedFilters, page:currentPage}, data => {
            currentPage = data.page;
            renderSummaryCards(data.summary, kind);
            byId("output").innerHTML = '<h2>' + (kind === "tangibles" ? "Tangibles" : "Intangibles") + ' Report</h2>' +
                renderTable(kind, data.rows, false) + pagination(data, kind, false);
        });
}
function goPage(kind, page) {
    if (deleting) return;
    if (currentReport === "global") {
        if (kind === "tangibles") globalView.tangiblePage = page;
        else globalView.intangiblePage = page;
        return renderGlobal();
    }
    currentPage = page;
    return renderSection();
}
function pagination(data, kind, global) {
    const start = data.total ? (data.page - 1) * data.page_size + 1 : 0;
    const end = Math.min(data.page * data.page_size, data.total);
    return '<div class="report-pagination" aria-label="' + kind + ' pagination">' +
        '<span>Showing ' + format(start) + '–' + format(end) + ' of ' + format(data.total) + ' records · Page ' + data.page + ' / ' + data.pages + '</span>' +
        '<button type="button" ' + (data.page <= 1 ? "disabled" : "") + ' onclick="goPage(\''+kind+'\','+(data.page-1)+')">Previous</button>' +
        '<button type="button" ' + (data.page >= data.pages ? "disabled" : "") + ' onclick="goPage(\''+kind+'\','+(data.page+1)+')">Next</button></div>';
}
function renderSummaryCards(summary, kind) {
    byId("reportSummary").innerHTML = [
        ["Records", format(summary.records)], ["Revenue", format(summary.revenue)+" LBP"],
        ["Gifts",format(summary.gifts)], [kind === "intangibles" ? "Sessions" : "Quantity",format(summary.quantity)]
    ].map(([label, value])=>'<div class="summary-card"><span>'+label+'</span><strong>'+value+'</strong></div>').join("");
}
function renderTable(kind, rows, daily) {
    const tangible = kind === "tangibles";
    let headers = daily ? ["Time","Type"] : ["Date","Time","Type"];
    headers = headers.concat(tangible
        ? ["Product","Flavor","Extra","Extra Flavor","Linked Gift","Quantity", ...(daily?["Base Cost"]:[]), "Current Stock","Total", ...(daily?["Net Profit"]:[]), "Action"]
        : ["Arena","Duration","Price","Action"]);
    let html = '<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join("")+'</tr></thead><tbody>';
    for (const item of rows) {
        const id = Number(item.id);
        let cells = daily ? [] : [escapeHtml(item.day)];
        cells.push(formatTime(item.created_at), rowType(item));
        if (tangible) cells.push(escapeHtml(item.product_name), escapeHtml(item.flavor), Number(item.is_extra)===1?"Yes":"No",
            escapeHtml(item.extra_flavor||"-"), escapeHtml(formatGift(item)), format(item.quantity),
            ...(daily?[format(item.total_base_cost)+" LBP"]:[]), stockText(item),format(item.total_price)+" LBP",
            ...(daily?[format(item.net_profit)+" LBP"]:[]));
        else cells.push(escapeHtml(item.arena_name),format(item.duration_minutes)+" minutes",format(item.price)+" LBP");
        cells.push('<button type="button" class="delete-report-btn" onclick="deleteReportItem(\''+(tangible?"tangible":"intangible")+'\','+id+')">Delete</button>');
        html += '<tr>'+cells.map(c=>'<td>'+c+'</td>').join("")+'</tr>';
    }
    if (!rows.length) html += '<tr><td colspan="'+headers.length+'">No matching records.</td></tr>';
    return html + '</tbody></table></div>';
}
function loadGlobalMonths(year) { globalView = {...globalView, level:"months", year}; return renderGlobal(); }
function loadGlobalDays(year,month) { globalView = {...globalView, level:"days", year,month}; return renderGlobal(); }
function loadGlobalTransactions(day,year,month) {
    globalView = {level:"transactions",day,year,month,tangiblePage:1,intangiblePage:1};
    return renderGlobal();
}
function renderGlobal() {
    configureControls();
    const view = {...globalView};
    const params = {type:view.level, year:view.year, month:view.month, day:view.day,
        tangible_page:view.tangiblePage, intangible_page:view.intangiblePage};
    return requestReport("global_drilldown.php",params,data=>{
        const {year,month,day,level} = view;
        let html = '<h2>Global Report</h2>';
        if (level==="years") {
            html += '<h3>Select Year</h3><div class="report-list">' + data.map(y=>'<button onclick="loadGlobalMonths('+Number(y)+')">'+Number(y)+'</button>').join("")+'</div>';
        } else if (level==="months") {
            html += '<button onclick="loadGlobal()">← Back to Years</button><h3>'+year+' · Select Month</h3><div class="report-list">'+data.map(m=>'<button onclick="loadGlobalDays('+year+','+Number(m)+')">'+monthName(m)+'</button>').join("")+'</div>';
        } else if (level==="days") {
            html += '<div class="month-action-row"><button onclick="loadGlobalMonths('+year+')">← Back to Months</button><a class="monthly-summary-access-btn" href="monthly_summary.php?year='+year+'&month='+month+'">Monthly Financial Summary →</a></div><h3>'+monthName(month)+' '+year+' · Select Day</h3><div class="report-list">'+data.filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).map(d=>'<button onclick="loadGlobalTransactions(\''+d+'\','+year+','+month+')">'+d+'</button>').join("")+'</div>';
        } else {
            const t=data.tangibles, i=data.intangibles;
            globalView.tangiblePage=t.page;
            globalView.intangiblePage=i.page;
            html += '<button onclick="loadGlobalDays('+year+','+month+')">← Back to Days</button><h3>'+escapeHtml(day)+'</h3>' +
                '<h3>Tangible Purchases & Gifts</h3>'+renderTable("tangibles",t.rows,true)+pagination(t,"tangibles",true)+
                '<h3>Intangible Purchases & Gifts</h3>'+renderTable("intangibles",i.rows,true)+pagination(i,"intangibles",true)+
                '<div class="daily-summary"><h3>Daily Summary (all records)</h3><p>Tangible Revenue: '+format(t.summary.revenue)+' LBP</p><p>Tangible Base Cost: '+format(t.summary.base_cost)+' LBP</p><p><strong>Tangible Net Profit: '+format(t.summary.net_profit)+' LBP</strong></p><p>Intangible Revenue: '+format(i.summary.revenue)+' LBP</p><p><strong>Total Revenue: '+format(Number(t.summary.revenue)+Number(i.summary.revenue))+' LBP</strong></p></div>';
        }
        if (Array.isArray(data) && !data.length) html += '<p>No records found for this period.</p>';
        byId("output").innerHTML=html;
    });
}
async function deleteReportItem(kind,id) {
    if (deleting || !Number.isSafeInteger(id) || id<=0 || !confirm("Delete this report item? It will be retained in Deleted Reports. Inventory will not be automatically changed.")) return;
    deleting=true;
    document.querySelectorAll(".delete-report-btn").forEach(button=>button.disabled=true);
    try {
        const response=await fetch(kind==="intangible"?"api/intangible/delete_usage.php":"api/tangible/delete_sale.php",{
            method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({id})});
        const data=await response.json();
        if (!response.ok || data.status!=="success") throw new Error(data.message || "Delete failed.");
        await refreshReport(); // stay on the same date, tab and page (server clamps the last page)
    } catch (e) {
        alert(e.message || "Unable to delete report item.");
    } finally {
        deleting=false;
        document.querySelectorAll(".delete-report-btn").forEach(button=>button.disabled=false);
    }
}
document.addEventListener("DOMContentLoaded",loadTangibles);

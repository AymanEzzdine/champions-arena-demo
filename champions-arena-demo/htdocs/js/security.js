(function () {
    const rawFetch = window.fetch.bind(window);
    window.fetch = async function (resource, options = {}) {
        const address = new URL(resource instanceof Request ? resource.url : resource, window.location.href);
        const method = String(options.method || (resource instanceof Request ? resource.method : "GET")).toUpperCase();
        if (address.origin === window.location.origin && /\/api\//.test(address.pathname) && !["GET","HEAD"].includes(method)) {
            return new Response(JSON.stringify({status:"error",message:"This public demo is read-only."}),{status:405,headers:{"Content-Type":"application/json"}});
        }
        try {
            const res = await rawFetch(resource,options);
            if (address.origin === window.location.origin && /\/api\//.test(address.pathname) &&
                !(res.headers.get("content-type") || "").includes("application/json")) {
                return new Response(JSON.stringify({status:"error",message:"Demo server returned an unexpected response."}),{status:502,headers:{"Content-Type":"application/json"}});
            }
            return res;
        } catch (e) {
            if (e.name === "AbortError") throw e;
            return new Response(JSON.stringify({status:"error",message:"Demo server unavailable."}),{status:503,headers:{"Content-Type":"application/json"}});
        }
    };
    function disableWrites() {
        const action = /^(delete\b|save\b|add customer\b|add name\b|add product\b|add expense\b|add item\b|add all to report\b|paid\b|add gift\b|add to cart\b)/i;
        document.querySelectorAll('button, input[type="submit"]').forEach(button => {
            const label=(button.textContent || button.value || "").replace(/^[+＋×\s]+/,"").trim();
            if(action.test(label)||button.matches(".delete-report-btn,.delete-btn,.delete-product-btn,.save-stock-btn,.quick-stock-btn,.add-btn,button[data-arena],.add-expense-btn")) {
                if (!button.disabled) button.disabled=true;
                button.title="Read-only portfolio demo";
                button.dataset.demoDisabled="true";
            }
        });
    }
    document.addEventListener("DOMContentLoaded",()=>{
        disableWrites();
        new MutationObserver(disableWrites).observe(document.body,{childList:true,subtree:true});
        document.addEventListener("submit",e=>{e.preventDefault();});
    });
})();

<?php
// The only interpolated SQL identifiers/expressions below are application constants.
function report_date($value): string {
    if (!is_string($value) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $value)) {
        throw new InvalidArgumentException('Enter a valid date.');
    }
    $parts = explode('-', $value);
    if ((int)$parts[0] < 1900 || (int)$parts[0] > 9998 ||
        !checkdate((int)$parts[1], (int)$parts[2], (int)$parts[0])) {
        throw new InvalidArgumentException('Enter a valid date.');
    }
    return $value;
}

function report_result(mysqli $conn, string $sql, string $types = '', array $params = []): mysqli_result {
    $stmt = $conn->prepare($sql);
    if (!$stmt) throw new RuntimeException($conn->error);
    if ($types !== '') $stmt->bind_param($types, ...$params);
    if (!$stmt->execute()) throw new RuntimeException($stmt->error);
    $result = $stmt->get_result();
    if (!$result) throw new RuntimeException($stmt->error);
    return $result;
}

function report_page(mysqli $conn, string $kind, array $filters): array {
    $today = DEMO_DATE;
    $from = report_date($filters['from'] ?? $today);
    $to = report_date($filters['to'] ?? $today);
    if ($from > $to) throw new InvalidArgumentException('From date must not be after To date.');
    $end = (new DateTimeImmutable($to))->modify('+1 day')->format('Y-m-d');
    $search = $filters['search'] ?? '';
    if (!is_string($search) || strlen($search) > 300) throw new InvalidArgumentException('Search is too long.');
    $page = filter_var($filters['page'] ?? 1, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($page === false) throw new InvalidArgumentException('Invalid page.');
    $limit = 50;
    $tangible = $kind === 'tangibles';
    $table = $tangible ? 'ca_demo_tangible_sales' : 'ca_demo_intangible_usage';
    $where = 's.created_at >= ? AND s.created_at < ?';
    $types = 'ss';
    $params = [$from, $end];
    if (trim($search) !== '') {
        $field = $tangible
            ? "CONCAT_WS(' ', s.id, s.product_name, s.flavor, s.extra_flavor, s.gift_product, s.gift_flavor, IF(s.is_gift=1,'Gift','Product'))"
            : "CONCAT_WS(' ', s.id, s.arena_name, s.duration_minutes, IF(s.is_gift=1,'Gift','Product'))";
        $where .= " AND $field LIKE ? ESCAPE '!'";
        $types .= 's';
        $params[] = '%' . strtr(trim($search), ['!' => '!!', '%' => '!%', '_' => '!_']) . '%';
    }
    $amount = $tangible ? 's.total_price' : 's.price';
    $qty = $tangible ? 's.quantity' : '1';
    $financial = $tangible ? ', COALESCE(SUM(s.total_base_cost),0) AS base_cost, COALESCE(SUM(s.net_profit),0) AS net_profit' : '';
    $summary = report_result($conn, "SELECT COUNT(*) AS records, COALESCE(SUM($amount),0) AS revenue,
        COALESCE(SUM(s.is_gift=1),0) AS gifts, COALESCE(SUM($qty),0) AS quantity $financial
        FROM $table s WHERE $where", $types, $params)->fetch_assoc();
    $total = (int)$summary['records'];
    $pages = max(1, (int)ceil($total / $limit));
    $page = min($page, $pages);
    $offset = ($page - 1) * $limit;
    // A scalar stock lookup avoids multiplying historical sales if duplicate labels exist.
    $fields = $tangible
        ? "s.*, DATE(s.created_at) AS day,
           (SELECT p.stock_quantity FROM ca_demo_price_settings p WHERE p.category='tangible' AND p.item_label=CONCAT(s.product_name,' - ',s.flavor) ORDER BY p.id LIMIT 1) AS current_stock,
           (SELECT p.low_stock_alert FROM ca_demo_price_settings p WHERE p.category='tangible' AND p.item_label=CONCAT(s.product_name,' - ',s.flavor) ORDER BY p.id LIMIT 1) AS low_stock_alert"
        : 's.*, DATE(s.created_at) AS day';
    $result = report_result($conn, "SELECT $fields FROM $table s WHERE $where ORDER BY s.created_at DESC, s.id DESC LIMIT ? OFFSET ?",
        $types . 'ii', array_merge($params, [$limit, $offset]));
    return ['rows' => $result->fetch_all(MYSQLI_ASSOC), 'summary' => $summary,
        'page' => $page, 'pages' => $pages, 'total' => $total, 'page_size' => $limit, 'from' => $from, 'to' => $to];
}

function report_respond(mysqli $conn, callable $callback): void {
    try {
        // Same consistent snapshot for counts and records. No table writes.
        if (!$conn->begin_transaction(MYSQLI_TRANS_START_READ_ONLY)) throw new RuntimeException($conn->error);
        $data = $callback();
        $conn->commit();
        echo json_encode(['status'=>'success','data'=>$data], JSON_INVALID_UTF8_SUBSTITUTE);
    } catch (Throwable $e) {
        $conn->rollback();
        $invalid = $e instanceof InvalidArgumentException;
        http_response_code($invalid ? 400 : 500);
        if (!$invalid) champions_log('reports', $e->getMessage());
        echo json_encode(['status'=>'error','message'=>$invalid ? $e->getMessage() : 'Unable to load reports. Check the database schema and system log.']);
    }
}

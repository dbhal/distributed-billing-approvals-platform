-- Seed users (passwords are BCrypt-encoded: admin123, manager123, employee123)
INSERT INTO users (email, password, full_name, role, department, created_at) VALUES
('admin@ledgerflow.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Alex Admin', 'ADMIN', 'Finance', NOW()),
('manager@ledgerflow.com', '$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG', 'Morgan Manager', 'MANAGER', 'Engineering', NOW()),
('employee@ledgerflow.com', '$2a$10$eByR4hGFUWjGSXkFmSMPheOuxHxBZfT/RwqkLvUGPGGKu0INvF4Hy', 'Emery Employee', 'EMPLOYEE', 'Engineering', NOW())
ON CONFLICT (email) DO NOTHING;

-- Seed expenses
INSERT INTO expenses (user_id, title, description, amount, category, status, submitted_at, updated_at) VALUES
(3, 'Flight to NYC', 'Round trip for client meeting', 450.00, 'TRAVEL', 'PENDING', NOW() - INTERVAL '3 days', NOW()),
(3, 'Team lunch', 'Quarterly team lunch at The Capital Grille', 285.50, 'MEALS', 'APPROVED', NOW() - INTERVAL '7 days', NOW()),
(3, 'JetBrains License', 'Annual IntelliJ IDEA Ultimate license', 149.99, 'SOFTWARE', 'REIMBURSED', NOW() - INTERVAL '14 days', NOW()),
(3, 'Conference Pass', 'AWS re:Invent 2026 full pass', 1899.00, 'TRAVEL', 'PENDING', NOW() - INTERVAL '1 day', NOW()),
(3, 'Office Monitor', '4K Dell UltraSharp 27"', 549.99, 'EQUIPMENT', 'REJECTED', NOW() - INTERVAL '10 days', NOW())
ON CONFLICT DO NOTHING;

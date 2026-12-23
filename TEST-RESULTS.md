# Test results (23 Dec 2026)

Backend: 30 API checks against a real MongoDB (login, product search, admin-only product changes, cart, stock limits, checkout, orders, admin status change and restock). Frontend: 3 browser-simulated (jsdom) flows against the real server: shopper cart and order, admin adds a product, normal user is blocked from /admin. Result: all pass. I did not open the apps in a real browser.

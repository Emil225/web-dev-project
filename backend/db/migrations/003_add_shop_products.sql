INSERT INTO products (name, category, description, price, image_url)
SELECT product_seed.name, product_seed.category, product_seed.description, product_seed.price, product_seed.image_url
FROM (VALUES
    ('Coastal Cycling Jersey', 'Cycling', 'A breathable, quick-drying jersey with a close fit and rear pockets for long training rides.', 89.00,
        'https://images.unsplash.com/photo-1541625602330-2277a4c46182?auto=format&fit=crop&w=800&q=80'),
    ('Open-Water Wetsuit', 'Swimming', 'Flexible neoprene construction helps retain warmth while allowing a natural stroke in open water.', 289.00,
        'https://images.unsplash.com/photo-1438029071396-1e831a7fa6d8?auto=format&fit=crop&w=800&q=80'),
    ('Tempo Running Shoes', 'Running', 'Lightweight cushioning and a responsive ride for tempo sessions and race-day pace work.', 159.00,
        'https://images.unsplash.com/photo-1571008887538-b36bb32f4571?auto=format&fit=crop&w=800&q=80'),
    ('Interval Training Chronograph', 'Training', 'A clear, easy-to-read chronograph for timing intervals, transitions and recovery periods.', 89.00,
        'https://images.unsplash.com/photo-1773755060442-6d128b70dd20?auto=format&fit=crop&w=800&q=80'),
    ('Electrolyte Sports Drink Pack', 'Nutrition', 'A mixed case of refreshing electrolyte drinks to help replenish fluids during long training days.', 24.90,
        'https://images.unsplash.com/photo-1741520504868-2cd8f940f977?auto=format&fit=crop&w=800&q=80'),
    ('Transition Gear Bag', 'Triathlon', 'A roomy, durable bag with separate space for race-day essentials and post-session kit.', 74.00,
        'https://images.unsplash.com/photo-1535879335191-618713ec3e3f?auto=format&fit=crop&w=800&q=80')
) AS product_seed(name, category, description, price, image_url)
WHERE NOT EXISTS (
    SELECT 1
    FROM products existing_product
    WHERE existing_product.name = product_seed.name
);

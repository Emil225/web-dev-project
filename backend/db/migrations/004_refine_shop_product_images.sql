UPDATE products
SET image_url = 'https://images.unsplash.com/photo-1545575439-3261931f52f1?auto=format&fit=crop&w=800&q=80'
WHERE name = 'Coastal Cycling Jersey';

UPDATE products
SET image_url = 'https://images.unsplash.com/photo-1598822738715-32eff3ad99b0?auto=format&fit=crop&w=800&q=80'
WHERE name = 'Open-Water Wetsuit';

UPDATE products
SET image_url = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'
WHERE name = 'Tempo Running Shoes';

UPDATE products
SET name = 'Interval Sports Watch',
    description = 'A digital workout watch with a clear display for tracking activity and timing interval sessions.',
    image_url = 'https://images.unsplash.com/photo-1434494745656-1aea7daa8f6f?auto=format&fit=crop&w=800&q=80'
WHERE name = 'Interval Training Chronograph';

UPDATE products
SET name = 'Gatorade Cool Blue Electrolyte Drink',
    description = 'A single-serve electrolyte drink to help replenish fluids during intense training.',
    price = 2.50,
    image_url = 'https://images.unsplash.com/photo-1545334894-9c7a7ccefaf8?auto=format&fit=crop&w=800&q=80'
WHERE name = 'Electrolyte Sports Drink Pack';

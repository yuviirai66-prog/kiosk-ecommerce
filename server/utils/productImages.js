const IMAGES = {
    'Hand-glazed Ceramic Mug': ['https://images.pexels.com/photos/28509629/pexels-photo-28509629.jpeg'],
    'Cast Iron Skillet 10"': ['https://images.pexels.com/photos/30537298/pexels-photo-30537298.jpeg'],
    'Bamboo Cutting Board': ['https://images.pexels.com/photos/6004121/pexels-photo-6004121.jpeg'],
    'Linen Kitchen Towels (Set of 3)': ['https://images.pexels.com/photos/4805220/pexels-photo-4805220.jpeg'],
    'Glass Storage Jars (Set of 4)': ['https://images.pexels.com/photos/8580711/pexels-photo-8580711.jpeg'],
    'Dotted Hardcover Notebook': ['https://images.pexels.com/photos/8702209/pexels-photo-8702209.jpeg'],
    'Brass Fountain Pen': ['https://images.pexels.com/photos/20691302/pexels-photo-20691302.jpeg'],
    'Washi Tape Set (10 rolls)': ['https://images.pexels.com/photos/32001365/pexels-photo-32001365.jpeg'],
    'Desk Planner Pad': ['https://images.pexels.com/photos/602900/pexels-photo-602900.jpeg'],
    'Pencil Roll Case': ['https://images.pexels.com/photos/20015509/pexels-photo-20015509.jpeg'],
    'Waxed Canvas Tote': ['https://images.pexels.com/photos/8148587/pexels-photo-8148587.jpeg'],
    'Everyday Sling Bag': ['https://images.pexels.com/photos/22432989/pexels-photo-22432989.jpeg'],
    'Foldable Shopping Bag': ['https://images.pexels.com/photos/20164888/pexels-photo-20164888.jpeg'],
    'Laptop Sleeve 14"': ['https://images.pexels.com/photos/7742558/pexels-photo-7742558.jpeg'],
    'Cold-pressed Candle (Cedar)': ['https://images.pexels.com/photos/37486335/pexels-photo-37486335.jpeg'],
    'Yoga Mat 6mm': ['https://images.pexels.com/photos/4325462/pexels-photo-4325462.jpeg'],
    'Herbal Tea Sampler': ['https://images.pexels.com/photos/8329262/pexels-photo-8329262.jpeg'],
    'Bath Salts Jar': ['https://images.pexels.com/photos/7777105/pexels-photo-7777105.jpeg'],
    'Wireless Charging Pad': ['https://images.pexels.com/photos/5961044/pexels-photo-5961044.jpeg'],
    'Braided USB-C Cable 2m': ['https://images.pexels.com/photos/3921711/pexels-photo-3921711.jpeg'],
    'Wooden Phone Stand': ['https://images.pexels.com/photos/5081927/pexels-photo-5081927.jpeg'],
    'Noise-light Earbuds Case': ['https://images.pexels.com/photos/33307582/pexels-photo-33307582.jpeg'],
    'Gift Box: Cosy Evening': ['https://images.pexels.com/photos/14643690/pexels-photo-14643690.jpeg'],
    'Plantable Seed Cards (Set of 6)': ['https://images.pexels.com/photos/8058300/pexels-photo-8058300.jpeg'],
};

// Ask Pexels for an 800px version so photos load fast
const small = (u) =>
    u.includes('images.pexels.com') && !u.includes('?') ? `${u}?auto=compress&cs=tinysrgb&w=800` : u;

module.exports = Object.fromEntries(
    Object.entries(IMAGES).map(([name, urls]) => [name, urls.map(small)])
);
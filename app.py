from flask import Flask, render_template, request, redirect, url_for, jsonify, session, flash, g
from flask_login import LoginManager, UserMixin, login_user, login_required, logout_user, current_user
from flask_babel import Babel, gettext as _, ngettext, lazy_gettext as _l
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
import sqlite3
import json
import os
from datetime import datetime

app = Flask(__name__,
           template_folder='templates',
           static_folder='static')
app.config['SECRET_KEY'] = 'kahve-admin-panel-secret-key-2026'

# Jinja2 custom filters
@app.template_filter('fromjson')
def fromjson_filter(value):
    if value is None:
        return []
    try:
        return json.loads(value)
    except (ValueError, TypeError):
        return []

UPLOAD_FOLDER = 'static/uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024

login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'

def get_locale():
    # 1. URL parameter (?lang=tr)
    lang = request.args.get('lang')
    if lang and lang in app.config['BABEL_SUPPORTED_LOCALES']:
        session['lang'] = lang
        return lang
    
    # 2. Session stored language
    if 'lang' in session:
        return session['lang']
    
    # 3. Cookie stored language
    cookie_lang = request.cookies.get('user_lang')
    if cookie_lang and cookie_lang in app.config['BABEL_SUPPORTED_LOCALES']:
        return cookie_lang
    
    # 4. Browser Accept-Language header
    return request.accept_languages.best_match(app.config['BABEL_SUPPORTED_LOCALES']) or 'tr'

# Flask-Babel configuration
babel = Babel(app, locale_selector=get_locale)
app.config['BABEL_DEFAULT_LOCALE'] = 'tr'
app.config['BABEL_SUPPORTED_LOCALES'] = ['tr', 'en']

# Make _() available in templates
@app.context_processor
def inject_locale():
    return {
        'get_locale': get_locale,
        'supported_locales': app.config['BABEL_SUPPORTED_LOCALES']
    }

# Dil değiştirme route'u
@app.route('/set-language/<lang>')
def set_language(lang):
    if lang in app.config['BABEL_SUPPORTED_LOCALES']:
        session['lang'] = lang
    resp = redirect(request.referrer or url_for('index'))
    resp.set_cookie('user_lang', lang, max_age=60*60*24*365)  # 1 yıl
    return resp

# Veritabanı yardımcı fonksiyonları
def get_db():
    db = sqlite3.connect('kahve.db')
    db.row_factory = sqlite3.Row
    return db

def init_db():
    db = get_db()
    
    # Kullanıcılar tablosu
    db.execute('''CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        language TEXT DEFAULT 'tr',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')
    
    # Menü öğeleri tablosu - dil desteği eklendi
    db.execute('''CREATE TABLE IF NOT EXISTS menu_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        name_en TEXT,
        category TEXT NOT NULL,
        price REAL NOT NULL,
        description TEXT,
        description_en TEXT,
        image TEXT,
        icon TEXT,
        is_active INTEGER DEFAULT 1,
        is_bestseller INTEGER DEFAULT 0,
        is_discount INTEGER DEFAULT 0,
        discount_percent INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')
    
    # Rezervasyonlar tablosu
    db.execute('''CREATE TABLE IF NOT EXISTS reservations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        date DATE NOT NULL,
        time TIME NOT NULL,
        guests INTEGER NOT NULL,
        notes TEXT,
        status TEXT DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')
    
    # İletişim mesajları tablosu
    db.execute('''CREATE TABLE IF NOT EXISTS contact_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT,
        message TEXT NOT NULL,
        is_read INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')
    
    # Site ayarları tablosu
    db.execute('''CREATE TABLE IF NOT EXISTS site_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL,
        value TEXT,
        value_en TEXT,
        description TEXT
    )''')
    
    # Galeri öğeleri tablosu - dil desteği eklendi
    db.execute('''CREATE TABLE IF NOT EXISTS gallery_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        image TEXT,
        review_text TEXT,
        review_text_en TEXT,
        review_author TEXT,
        review_stars INTEGER DEFAULT 5,
        product_name TEXT,
        product_name_en TEXT,
        is_active INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')
    
    # Siparişler tablosu
    db.execute('''CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        customer_email TEXT,
        customer_address TEXT NOT NULL,
        items TEXT NOT NULL,
        total_amount REAL NOT NULL,
        status TEXT DEFAULT 'pending',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )''')
    
    # Varsayılan admin kullanıcısını oluştur
    cursor = db.execute("SELECT id FROM users WHERE username = ?", ('admin',))
    if not cursor.fetchone():
        hashed_password = generate_password_hash('admin123')
        db.execute("INSERT INTO users (username, password) VALUES (?, ?)", ('admin', hashed_password))
    
    # Varsayılan ayarları ekle
    default_settings = [
        ('site_title', 'Kahve Tutkusu', 'Kahve Passion', 'Site başlığı'),
        ('site_description', 'En taze çekirdeklerden gelen lezzet', 'Taste from the freshest beans', 'Site açıklaması'),
        ('address', 'Atatürk Bulvarı No:123, Kadıköy, İstanbul', 'Ataturk Blvd No:123, Kadikoy, Istanbul', 'Adres'),
        ('phone', '+90 216 123 45 67', '+90 216 123 45 67', 'Telefon'),
        ('email', 'info@kahvetutkusu.com', 'info@kahvetutkusu.com', 'E-posta'),
        ('working_hours', 'Hafta içi: 07:00 - 23:00 | Hafta sonu: 08:00 - 22:00', 'Weekdays: 07:00 - 23:00 | Weekends: 08:00 - 22:00', 'Çalışma saatleri')
    ]
    
    for key, value, value_en, desc in default_settings:
        cursor = db.execute("SELECT id FROM site_settings WHERE key = ?", (key,))
        if not cursor.fetchone():
            db.execute("INSERT INTO site_settings (key, value, value_en, description) VALUES (?, ?, ?, ?)", (key, value, value_en, desc))
    
    # Varsayılan menü öğelerini ekle
    menu_items = [
        ('Espresso', 'Espresso', 'sicak', 65, 'Yoğun, kremsi İtalyan kahvesi', 'Intense, creamy Italian coffee', 'images/menu/espresso.jpg', '☕'),
        ('Americano', 'Americano', 'sicak', 75, 'Espresso + sıcak su', 'Espresso + hot water', 'images/menu/americano.jpg', '☕'),
        ('Latte', 'Latte', 'sicak', 95, 'Espresso + buharla ısıtılmış süt', 'Espresso + steamed milk', 'images/menu/latte.jpg', '☕'),
        ('Cappuccino', 'Cappuccino', 'sicak', 90, 'Espresso, süt ve köpük', 'Espresso, milk and foam', 'images/menu/cappuccino.jpg', '☕'),
        ('Mocha', 'Mocha', 'sicak', 105, 'Espresso, çikolata ve süt', 'Espresso, chocolate and milk', 'images/menu/mocha.jpg', '☕'),
        ('Soğuk Brew', 'Cold Brew', 'soguk', 85, '12 saat demlenmiş soğuk kahve', '12-hour steeped cold coffee', 'images/menu/coldbrew.jpg', '🧊'),
        ('Ice Latte', 'Ice Latte', 'soguk', 95, 'Espresso, soğuk süt ve buz', 'Espresso, cold milk and ice', 'images/menu/icelatte.jpg', '🧊'),
        ('Tiramisu', 'Tiramisu', 'tatli', 130, 'İtalyan kahveli kek', 'Italian coffee cake', 'images/menu/tiramisu.jpg', '🍰'),
        ('Cheesecake', 'Cheesecake', 'tatli', 125, 'Frambuazlı çikolatalı', 'Raspberry chocolate', 'images/menu/cheesecake.jpg', '🍰'),
    ]
    
    for name, name_en, category, price, desc, desc_en, image, icon in menu_items:
        cursor = db.execute("SELECT id FROM menu_items WHERE name = ?", (name,))
        if not cursor.fetchone():
            db.execute("INSERT INTO menu_items (name, name_en, category, price, description, description_en, image, icon) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", 
                      (name, name_en, category, price, desc, desc_en, image, icon))
    
    db.commit()
    db.close()

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def save_upload(file):
    if file and file.filename:
        if allowed_file(file.filename):
            os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
            filename = secure_filename(file.filename)
            name, ext = os.path.splitext(filename)
            filename = f"{name}_{int(datetime.now().timestamp())}{ext}"
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            return f"uploads/{filename}"
    return None

class User(UserMixin):
    def __init__(self, id, username, password):
        self.id = id
        self.username = username
        self.password = password

@login_manager.user_loader
def load_user(user_id):
    db = get_db()
    user = db.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()
    db.close()
    if user:
        return User(user['id'], user['username'], user['password'])
    return None

# Admin Panel Routes
@app.route('/admin/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')
        db = get_db()
        user = db.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()
        db.close()
        
        if user and check_password_hash(user['password'], password):
            user_obj = User(user['id'], user['username'], user['password'])
            login_user(user_obj)
            return redirect(url_for('admin_dashboard'))
    
    return render_template('admin/login.html')

@app.route('/admin/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('login'))

@app.route('/admin')
@login_required
def admin_dashboard():
    db = get_db()
    
    total_orders = db.execute("SELECT COUNT(*) FROM reservations").fetchone()[0]
    pending_orders = db.execute("SELECT COUNT(*) FROM reservations WHERE status = 'pending'").fetchone()[0]
    total_messages = db.execute("SELECT COUNT(*) FROM contact_messages").fetchone()[0]
    unread_messages = db.execute("SELECT COUNT(*) FROM contact_messages WHERE is_read = 0").fetchone()[0]
    menu_items = db.execute("SELECT COUNT(*) FROM menu_items").fetchone()[0]
    
    total_sales_orders = db.execute("SELECT COUNT(*) FROM orders").fetchone()[0]
    pending_sales_orders = db.execute("SELECT COUNT(*) FROM orders WHERE status = 'pending'").fetchone()[0]
    
    recent_reservations = db.execute("SELECT * FROM reservations ORDER BY created_at DESC LIMIT 5").fetchall()
    recent_messages = db.execute("SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 5").fetchall()
    recent_orders = db.execute("SELECT * FROM orders ORDER BY created_at DESC LIMIT 5").fetchall()
    
    db.close()
    
    # Convert Row objects to dictionaries
    recent_reservations_dict = [dict(item) for item in recent_reservations]
    recent_messages_dict = [dict(item) for item in recent_messages]
    recent_orders_dict = [dict(item) for item in recent_orders]
    
    return render_template('admin/dashboard.html',
                         total_orders=total_orders,
                         pending_orders=pending_orders,
                         total_messages=total_messages,
                         unread_messages=unread_messages,
                         menu_items=menu_items,
                         total_sales_orders=total_sales_orders,
                         pending_sales_orders=pending_sales_orders,
                         recent_reservations=recent_reservations_dict,
                         recent_messages=recent_messages_dict,
                         recent_orders=recent_orders_dict)

# Menü CRUD
@app.route('/admin/menu')
@login_required
def admin_menu():
    categories = ['sicak', 'soguk', 'tatli', 'yemek']
    db = get_db()
    items = db.execute("SELECT * FROM menu_items").fetchall()
    db.close()
    # Convert Row objects to dictionaries for JSON serialization
    items_dict = [dict(item) for item in items]
    return render_template('admin/menu.html', items=items_dict, categories=categories)

@app.route('/admin/menu/add', methods=['POST'])
@login_required
def add_menu_item():
    name = request.form.get('name')
    name_en = request.form.get('name_en')
    category = request.form.get('category')
    price = float(request.form.get('price'))
    description = request.form.get('description')
    description_en = request.form.get('description_en')
    icon = request.form.get('icon')
    is_bestseller = 1 if request.form.get('is_bestseller') else 0
    is_discount = 1 if request.form.get('is_discount') else 0
    discount_percent = int(request.form.get('discount_percent', 0))
    
    uploaded_path = save_upload(request.files.get('image_file'))
    image = uploaded_path if uploaded_path else request.form.get('image')
    
    db = get_db()
    db.execute("INSERT INTO menu_items (name, name_en, category, price, description, description_en, image, icon, is_bestseller, is_discount, discount_percent) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
               (name, name_en, category, price, description, description_en, image, icon, is_bestseller, is_discount, discount_percent))
    db.commit()
    db.close()
    
    return redirect(url_for('admin_menu'))

@app.route('/admin/menu/edit/<int:id>', methods=['POST'])
@login_required
def edit_menu_item(id):
    name = request.form.get('name')
    name_en = request.form.get('name_en')
    category = request.form.get('category')
    price = float(request.form.get('price'))
    description = request.form.get('description')
    description_en = request.form.get('description_en')
    icon = request.form.get('icon')
    is_bestseller = 1 if request.form.get('is_bestseller') else 0
    is_discount = 1 if request.form.get('is_discount') else 0
    is_active = 1 if request.form.get('is_active') else 0
    discount_percent = int(request.form.get('discount_percent', 0))
    
    uploaded_path = save_upload(request.files.get('image_file'))
    image = uploaded_path if uploaded_path else request.form.get('image')
    
    db = get_db()
    db.execute("UPDATE menu_items SET name=?, name_en=?, category=?, price=?, description=?, description_en=?, image=?, icon=?, is_bestseller=?, is_discount=?, is_active=?, discount_percent=? WHERE id=?",
               (name, name_en, category, price, description, description_en, image, icon, is_bestseller, is_discount, is_active, discount_percent, id))
    db.commit()
    db.close()
    
    return redirect(url_for('admin_menu'))

@app.route('/admin/menu/delete/<int:id>')
@login_required
def delete_menu_item(id):
    db = get_db()
    db.execute("DELETE FROM menu_items WHERE id=?", (id,))
    db.commit()
    db.close()
    return redirect(url_for('admin_menu'))

# Rezervasyonlar
@app.route('/admin/reservations')
@login_required
def admin_reservations():
    db = get_db()
    reservations = db.execute("SELECT * FROM reservations ORDER BY date DESC, time DESC").fetchall()
    db.close()
    # Convert Row objects to dictionaries
    reservations_dict = [dict(item) for item in reservations]
    return render_template('admin/reservations.html', reservations=reservations_dict)

@app.route('/admin/reservation/<int:id>/status/<status>')
@login_required
def update_reservation_status(id, status):
    db = get_db()
    db.execute("UPDATE reservations SET status=? WHERE id=?", (status, id))
    db.commit()
    db.close()
    return redirect(url_for('admin_reservations'))

# Mesajlar
@app.route('/admin/messages')
@login_required
def admin_messages():
    db = get_db()
    messages = db.execute("SELECT * FROM contact_messages ORDER BY created_at DESC").fetchall()
    db.close()
    # Convert Row objects to dictionaries
    messages_dict = [dict(item) for item in messages]
    return render_template('admin/messages.html', messages=messages_dict)

@app.route('/admin/message/<int:id>/read')
@login_required
def mark_message_read(id):
    db = get_db()
    db.execute("UPDATE contact_messages SET is_read=1 WHERE id=?", (id,))
    db.commit()
    db.close()
    return redirect(url_for('admin_messages'))

# Ayarlar
@app.route('/admin/settings', methods=['GET', 'POST'])
@login_required
def admin_settings():
    if request.method == 'POST':
        db = get_db()
        for key, value in request.form.items():
            if not key.endswith('_en'):
                en_key = key + '_en'
                value_en = request.form.get(en_key, value)
                db.execute("INSERT OR REPLACE INTO site_settings (key, value, value_en) VALUES (?, ?, ?)", (key, value, value_en))
        db.commit()
        db.close()
        return redirect(url_for('admin_settings'))
    
    db = get_db()
    settings = db.execute("SELECT * FROM site_settings").fetchall()
    db.close()
    settings_dict = {s['key']: s['value'] for s in settings}
    settings_dict_en = {s['key'] + '_en': s['value_en'] for s in settings if s['value_en']}
    settings_dict.update(settings_dict_en)
    return render_template('admin/settings.html', settings=settings_dict)

# Galeri
@app.route('/admin/gallery')
@login_required
def admin_gallery():
    db = get_db()
    items = db.execute("SELECT * FROM gallery_items").fetchall()
    db.close()
    # Convert Row objects to dictionaries for JSON serialization
    items_dict = [dict(item) for item in items]
    return render_template('admin/gallery.html', items=items_dict)

@app.route('/admin/gallery/add', methods=['POST'])
@login_required
def add_gallery_item():
    review_text = request.form.get('review_text')
    review_text_en = request.form.get('review_text_en')
    review_author = request.form.get('review_author')
    review_stars = int(request.form.get('review_stars', 5))
    product_name = request.form.get('product_name')
    product_name_en = request.form.get('product_name_en')
    
    uploaded_path = save_upload(request.files.get('image_file'))
    image = uploaded_path if uploaded_path else request.form.get('image')
    
    db = get_db()
    db.execute("INSERT INTO gallery_items (image, review_text, review_text_en, review_author, review_stars, product_name, product_name_en) VALUES (?, ?, ?, ?, ?, ?, ?)",
               (image, review_text, review_text_en, review_author, review_stars, product_name, product_name_en))
    db.commit()
    db.close()
    
    return redirect(url_for('admin_gallery'))

@app.route('/admin/gallery/delete/<int:id>')
@login_required
def delete_gallery_item(id):
    db = get_db()
    db.execute("DELETE FROM gallery_items WHERE id=?", (id,))
    db.commit()
    db.close()
    return redirect(url_for('admin_gallery'))

# Siparişler
@app.route('/admin/orders')
@login_required
def admin_orders():
    db = get_db()
    orders = db.execute("SELECT * FROM orders ORDER BY created_at DESC").fetchall()
    db.close()
    orders_dict = [dict(item) for item in orders]
    return render_template('admin/orders.html', orders=orders_dict)

@app.route('/admin/order/<int:id>/status/<status>')
@login_required
def update_order_status(id, status):
    db = get_db()
    db.execute("UPDATE orders SET status=? WHERE id=?", (status, id))
    db.commit()
    db.close()
    return redirect(url_for('admin_orders'))

# API Endpoints for frontend
@app.route('/api/menu')
def api_menu():
    lang = get_locale()
    db = get_db()
    items = db.execute("SELECT * FROM menu_items WHERE is_active = 1").fetchall()
    db.close()
    return jsonify([{
        'id': item['id'],
        'name': item['name_en'] if lang == 'en' and item['name_en'] else item['name'],
        'category': item['category'],
        'price': item['price'],
        'description': item['description_en'] if lang == 'en' and item['description_en'] else item['description'],
        'image': item['image'],
        'icon': item['icon'],
        'is_bestseller': bool(item['is_bestseller']),
        'is_discount': bool(item['is_discount']),
        'discount_percent': item['discount_percent']
    } for item in items])

@app.route('/api/settings')
def api_settings():
    lang = get_locale()
    db = get_db()
    settings = db.execute("SELECT * FROM site_settings").fetchall()
    db.close()
    return jsonify({s['key']: (s['value_en'] if lang == 'en' and s['value_en'] else s['value']) for s in settings})

@app.route('/api/gallery')
def api_gallery():
    lang = get_locale()
    db = get_db()
    items = db.execute("SELECT * FROM gallery_items WHERE is_active = 1").fetchall()
    db.close()
    return jsonify([{
        'image': item['image'],
        'review_text': item['review_text_en'] if lang == 'en' and item['review_text_en'] else item['review_text'],
        'review_author': item['review_author'],
        'review_stars': item['review_stars'],
        'product_name': item['product_name_en'] if lang == 'en' and item['product_name_en'] else item['product_name']
    } for item in items])

@app.route('/api/reservation', methods=['POST'])
def api_reservation():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO reservations (name, phone, date, time, guests, notes) VALUES (?, ?, ?, ?, ?, ?)",
               (data.get('name'), data.get('phone'), data.get('date'), data.get('time'), data.get('guests'), data.get('notes')))
    db.commit()
    db.close()
    return jsonify({'success': True, 'message': _('Rezervasyon alındı')})

@app.route('/api/contact', methods=['POST'])
def api_contact():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
               (data.get('name'), data.get('email'), data.get('subject'), data.get('message')))
    db.commit()
    db.close()
    return jsonify({'success': True, 'message': _('Mesaj gönderildi')})

@app.route('/api/order', methods=['POST'])
def api_order():
    data = request.get_json()
    db = get_db()
    db.execute("INSERT INTO orders (customer_name, customer_phone, customer_email, customer_address, items, total_amount, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
               (data.get('customer_name'), data.get('customer_phone'), data.get('customer_email'), data.get('customer_address'), json.dumps(data.get('items', [])), data.get('total_amount'), 'pending', data.get('notes')))
    db.commit()
    db.close()
    return jsonify({'success': True, 'message': _('Siparişiniz alındı')})

# Ana site
@app.route('/')
def index():
    return app.send_static_file('dönme.html')

if __name__ == '__main__':
    init_db()
    app.run(debug=True, port=5000, host="0.0.0.0")
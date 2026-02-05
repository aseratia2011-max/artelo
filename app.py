from flask import Flask, send_from_directory, render_template

# إنشاء تطبيق Flask
app = Flask(__name__, static_folder='.', static_url_path='')

# الصفحة الرئيسية (بترجع ملف index.html)
@app.route('/')
def home():
    return send_from_directory('.', 'index.html')

# تشغيل ملفات الـ CSS والـ JS
@app.route('/<path:path>')
def send_static(path):
    return send_from_directory('.', path)

# تشغيل السيرفر
if __name__ == '__main__':
    print("🎨 Artello Server Started...")
    print("👉 Go to: http://127.0.0.1:5000")
    app.run(debug=True, port=5000)
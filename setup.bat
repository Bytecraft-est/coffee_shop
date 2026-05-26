@echo off
echo Kahve Admin Paneli Kurulumu
echo.
echo Bu sürüm SQLAlchemy bağımlılığı olmadan çalışır.
echo.
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
echo.
echo Kurulum tamamlandı!
echo Uygulamayı başlatmak için: python app.py
echo.
echo Admin paneli: http://localhost:5000/admin
echo Kullanıcı adı: admin
echo Şifre: admin123
echo.
pause
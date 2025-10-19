from flask import Flask, render_template, request, jsonify
import re
import smtplib
from email.message import EmailMessage
from email.header import Header
from email.utils import formataddr

app = Flask(__name__)

# Данные для электронной почты
EMAIL_SENDER = 'gruzoperevozki.sender92@mail.ru'
EMAIL_PASSWORD = 'sBktuyj86xJuns6qg0yi'
EMAIL_RECEIVER = 'narek.hovakyan@mail.ru'  # Кому должно прийти письмо


@app.route('/')
def index():      
    return render_template('index.html')

@app.route('/submit', methods=['POST'])
def submit():
    name = request.form.get('name', '').strip()
    contact = request.form.get('contact', '').strip()
    message = request.form.get('message', '').strip()

    if len(name) < 2:
        return jsonify({"status": "error", "message": "Имя должно содержать минимум 2 символа."}), 400

    if not contact:
        return jsonify({"status": "error", "message": "Контакт обязателен."}), 400

    phone_pattern = re.compile(r'^\+?\d{6,15}$')
    email_pattern = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')
    contact_cleaned = contact.replace(" ", "")

    if not (phone_pattern.match(contact_cleaned) or email_pattern.match(contact)):
        return jsonify({"status": "error", "message": "Введите корректный номер телефона или email."}), 400

    try:
        email_content = f"""
Новая заявка с сайта:

Имя: {name}
Контакт: {contact}
Сообщение: {message if message else "(сообщение отсутствует)"}
"""

        msg = EmailMessage()
        msg.set_content(email_content, charset='utf-8')
        msg['Subject'] = str(Header('Новая заявка с сайта', 'utf-8'))
        msg['From'] = formataddr((str(Header('Заявка с сайта', 'utf-8')), EMAIL_SENDER))
        msg['To'] = EMAIL_RECEIVER

        with smtplib.SMTP_SSL('smtp.mail.ru', 465) as smtp:
            smtp.login(EMAIL_SENDER, EMAIL_PASSWORD)
            smtp.send_message(msg)

        return jsonify({"status": "success", "message": "Спасибо за заявку! Мы свяжемся с вами в ближайшее время."})

    except Exception as e:
        print("Ошибка при отправке email:", e)
        return jsonify({"status": "error", "message": "Ошибка отправки. Попробуйте позже."}), 500

if __name__ == '__main__':
    app.run(debug=True)

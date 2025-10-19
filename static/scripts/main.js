// Отключаем автоматическое восстановление скролла браузером
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}

// Reveal on scroll effect - активируется один раз при появлении
function revealOnScroll() {
  const reveals = document.querySelectorAll('.reveal');
  const windowHeight = window.innerHeight;
  const revealPoint = 150;

  reveals.forEach(elem => {
    const revealTop = elem.getBoundingClientRect().top;

    if (revealTop < windowHeight - revealPoint) {
      elem.classList.add('active');
    }
  });
}

window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', revealOnScroll);

document.addEventListener('DOMContentLoaded', () => {
  // Скроллим страницу в начало с небольшой задержкой
  setTimeout(() => {
    window.scrollTo(0, 0);
  }, 50);

  const form = document.getElementById('contactForm');
  const formMessage = document.getElementById('formMessage');

  // Загрузка данных из JSON
  fetch('/static/data/content.json?v=' + Date.now())
    .then(res => res.json())
    .then(data => {
      document.getElementById('whyTitle').textContent = data.whyMe.title;
      document.getElementById('whyText').textContent = data.whyMe.text;
    })
    .catch(err => {
      console.error('Ошибка при загрузке JSON:', err);
    });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const name = formData.get('name').trim();
    const contact = formData.get('contact').trim();

    // Проверка имени
    if (name.length < 2) {
      formMessage.textContent = 'Имя должно быть не короче 2 символов.';
      formMessage.className = 'form-message error';
      return;
    }

    // Проверка контакта
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneDigits = contact.replace(/\D/g, '');
    const isEmail = emailPattern.test(contact);
    const isPhone = phoneDigits.length >= 6 && phoneDigits.length <= 15;

    if (!isEmail && !isPhone) {
      formMessage.textContent = 'Введите корректный email или номер телефона.';
      formMessage.className = 'form-message error';
      return;
    }

    try {
      const response = await fetch('/submit', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (result.status === 'success') {
        formMessage.textContent = result.message;
        formMessage.className = 'form-message success';
        form.reset();
      } else {
        formMessage.textContent = result.message || 'Ошибка отправки.';
        formMessage.className = 'form-message error';
      }

    } catch (err) {
      formMessage.textContent = 'Ошибка отправки. Попробуйте позже.';
      formMessage.className = 'form-message error';
      console.error('Ошибка fetch:', err);
    }
  });
});

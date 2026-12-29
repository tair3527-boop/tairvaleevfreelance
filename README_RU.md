# APEX — Digital Studio

Статический многостраничный сайт APEX. На главной размещены три локальные 3D-модели GLB, а связь с владельцем сайта осуществляется напрямую через Telegram: https://t.me/BONOCLAUDE. Формы заявок, конфигуратор, сбор контактов на сайте и отдельная страница политики конфиденциальности в этой сборке отсутствуют.

## Структура

- `/` — главная;
- `/about/` — о студии;
- `/services/` и три страницы направлений;
- `/projects/`, `/projects/finora/`, `/projects/clifford/` — портфолио;
- `/contacts/` — прямой контакт через Telegram;
- `/assets/models/` — три авторские GLB-модели;
- `/assets/images/clifford-mark.svg` — графический знак Clifford;
- `/assets/css/site.css` и `/assets/js/site.js` — общие стили и логика.

## Локальный запуск

На Windows запустите `START_LOCAL.bat`. Он откроет локальный сервер на `http://127.0.0.1:8000/`. Либо выполните в PowerShell из корня проекта:

```powershell
py -m http.server 8000 --bind 127.0.0.1
```

Не открывайте `index.html` двойным щелчком: внутренние ссылки начинаются от корня домена.

## Публикация

Содержимое каталога проекта размещается в корне ветки `main` репозитория `tair3527-boop/tairvaleevfreelance`. GitHub Pages должен публиковать `main` из `/ (root)`. Файл `CNAME` оставлен для домена `tairvaleevfreelance.ru`.

## 3D

Три модели APEX созданы процедурно специально для сайта и сохранены в GLB: `apex-chrome-knot.glb`, `apex-orbital-core.glb`, `apex-ruby-object.glb`. Модели хранятся локально в репозитории. Для интерактивного просмотра подключается `model-viewer` через jsDelivr; если CDN недоступен, остаётся CSS fallback для главного объекта.

## Публичные файлы

В релиз не включаются `.env`, `.dev.vars`, приватные ключи, токены и пароли. Не добавляйте секреты в HTML, CSS, JavaScript или другие файлы GitHub Pages.

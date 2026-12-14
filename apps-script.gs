/* =====================================================================
   Приём заявок с сайта kdkalinin.ru
   Пишет строку в Google-таблицу и отправляет сообщение в телеграм.

   Что нужно поменять: только две строки ниже — TOKEN и CHAT.
   Больше в этом файле менять ничего не надо.
   ===================================================================== */

var TOKEN = 'ВСТАВЬТЕ_СЮДА_ТОКЕН_БОТА';
var CHAT  = 'ВСТАВЬТЕ_СЮДА_ЧИСЛО_CHAT_ID';

var ЗАГОЛОВКИ = ['Дата заявки', 'Имя', 'Контакт', 'Дата и формат', 'Комментарий', 'Страница'];

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);

    // поле-ловушка: его заполняют только роботы, такие заявки молча отбрасываем
    if (d.company) return ответ({ ok: true });

    var лист = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (лист.getLastRow() === 0) {
      лист.appendRow(ЗАГОЛОВКИ);
      лист.getRange(1, 1, 1, ЗАГОЛОВКИ.length).setFontWeight('bold');
      лист.setFrozenRows(1);
    }

    var когда = Utilities.formatDate(new Date(), 'Europe/Kaliningrad', 'dd.MM.yyyy HH:mm');
    лист.appendRow([
      когда,
      d.name    || '',
      d.contact || '',
      d.date    || '',
      d.message || '',
      d.page    || ''
    ]);

    var текст =
      'Новая заявка с сайта' + '\n\n' +
      'Имя: '      + (d.name    || '—') + '\n' +
      'Контакт: '  + (d.contact || '—') + '\n' +
      'Событие: '  + (d.date    || '—') + '\n' +
      'Комментарий: ' + (d.message || '—') + '\n\n' +
      когда;

    UrlFetchApp.fetch('https://api.telegram.org/bot' + TOKEN + '/sendMessage', {
      method: 'post',
      payload: { chat_id: CHAT, text: текст },
      muteHttpExceptions: true
    });

    return ответ({ ok: true });

  } catch (err) {
    return ответ({ ok: false, error: String(err) });
  }
}

function doGet() {
  return ответ({ ok: true, info: 'Приём заявок работает' });
}

function ответ(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* Проверка: нажмите «Выполнить» на этой функции — в телеграм придёт
   тестовое сообщение, а в таблицу добавится строка «Проверка». */
function проверка() {
  doPost({ postData: { contents: JSON.stringify({
    name: 'Проверка',
    contact: 'это тестовая заявка',
    date: '—',
    message: 'Если вы это видите, всё подключено верно.',
    page: 'тест'
  }) } });
}

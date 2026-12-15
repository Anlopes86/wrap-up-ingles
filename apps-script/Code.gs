const TRACKING_SHEET_PROPERTY = 'WRAP_UP_TRACKING_SHEET_ID';
const TRACKING_SHEET_NAME = 'Plays do vídeo';

function setup() {
  const properties = PropertiesService.getScriptProperties();
  let spreadsheetId = properties.getProperty(TRACKING_SHEET_PROPERTY);
  let spreadsheet;

  if (spreadsheetId) {
    spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  } else {
    spreadsheet = SpreadsheetApp.create('Wrap-up da Lu — Plays do vídeo');
    spreadsheetId = spreadsheet.getId();
    properties.setProperty(TRACKING_SHEET_PROPERTY, spreadsheetId);
  }

  spreadsheet.setSpreadsheetTimeZone('America/Sao_Paulo');
  let sheet = spreadsheet.getSheetByName(TRACKING_SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.getSheets()[0];
    sheet.setName(TRACKING_SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange('A1:B1').merge();
    sheet.getRange('A1').setValue('Wrap-up da Lu — visualizações da surpresa');
    sheet.getRange('A2').setValue('Total de plays');
    sheet.getRange('B2').setFormula('=COUNTA(A5:A)');
    sheet.getRange('A4:B4').setValues([['Data e hora', 'Evento']]);
    sheet.getRange('A1:B1').setFontWeight('bold').setFontSize(14);
    sheet.getRange('A2:B2').setFontWeight('bold');
    sheet.getRange('A4:B4').setFontWeight('bold').setBackground('#d5ff67');
    sheet.setFrozenRows(4);
    sheet.setColumnWidth(1, 190);
    sheet.setColumnWidth(2, 130);
  }

  Logger.log('Planilha privada: %s', spreadsheet.getUrl());
  return spreadsheet.getUrl();
}

function doPost(event) {
  const parameters = event && event.parameter ? event.parameter : {};
  if (parameters.event !== 'play' || parameters.video !== 'surprise-2026') {
    return ContentService.createTextOutput('Ignored');
  }

  const spreadsheetId = PropertiesService.getScriptProperties()
    .getProperty(TRACKING_SHEET_PROPERTY);
  if (!spreadsheetId) {
    return ContentService.createTextOutput('Run setup first');
  }

  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sheet = spreadsheet.getSheetByName(TRACKING_SHEET_NAME);
  sheet.appendRow([new Date(), 'Play']);
  sheet.getRange(sheet.getLastRow(), 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');
  return ContentService.createTextOutput('OK');
}

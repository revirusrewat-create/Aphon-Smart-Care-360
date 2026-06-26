/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FileCode, Play, Copy, CheckCircle2, Info, Download, ExternalLink } from 'lucide-react';

export function GASExportModule() {
  const [copied, setCopied] = useState<string | null>(null);

  const codeGS = `/**
 * Google Apps Script Backend for STAR Care 360 (Guidance System)
 * 1. Create a Spreadsheet (Google Sheets)
 * 2. Extensions > Apps Script
 * 3. Replace all code in Code.gs with this script
 * 4. Add "index.html" file to the Apps Script project
 */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('STAR Care 360 - Guidance System')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/**
 * Main API Entry Point for SPA (using google.script.run)
 */
function apiProxy(payload) {
  var data = typeof payload === 'string' ? JSON.parse(payload) : payload;
  var action = data.action;
  
  if (action === "sync_data") {
    return handleSync(data.sheetName, data.payload);
  }
  
  if (action === "get_data") {
    return handleGetData(data.sheetName);
  }
  
  return { error: "Unknown action" };
}

/**
 * Dynamic Sheet Handler: Merges or Appends data
 */
function handleSync(sheetName, items) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  
  if (!Array.isArray(items)) return { success: false, error: "Payload must be array" };
  if (items.length === 0) return { success: true, count: 0 };

  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    var firstItem = items[0];
    sheet.appendRow(Object.keys(firstItem));
  }

  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var dataRows = sheet.getDataRange().getValues();
  var idColumnIndex = headers.indexOf("id");
  if (idColumnIndex === -1) idColumnIndex = 0; // Default to first column if no "id" header

  items.forEach(function(item) {
    var rowData = headers.map(function(h) { 
      var val = item[h];
      return (val === undefined || val === null) ? "" : val;
    });

    var existingRowIndex = -1;
    // Simple look-up by ID (column 1-based)
    for (var r = 1; r < dataRows.length; r++) {
      if (String(dataRows[r][idColumnIndex]) === String(item.id)) {
        existingRowIndex = r + 1;
        break;
      }
    }

    if (existingRowIndex > 0) {
      sheet.getRange(existingRowIndex, 1, 1, rowData.length).setValues([rowData]);
    } else {
      sheet.appendRow(rowData);
    }
  });

  return { success: true, count: items.length };
}

function handleGetData(sheetName) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  
  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  
  var headers = data[0];
  var result = [];
  for (var i = 1; i < data.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = data[i][j];
    }
    result.push(obj);
  }
  return result;
}

/**
 * Optional: Support for standard HTTP Web App calls
 */
function doPost(e) {
  var res = apiProxy(e.postData.contents);
  return ContentService.createTextOutput(JSON.stringify(res))
    .setMimeType(ContentService.MimeType.JSON);
}
`;

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn font-sans">
      <div className="bg-elegant-card p-6 rounded-3xl border border-elegant-border shadow-xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-indigo-500/10 rounded-xl">
            <FileCode className="h-6 w-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">ส่งออกไฟล์เพื่อใช้งานในโรงเรียน (Export to SPA)</h1>
            <p className="text-elegant-muted text-xs">คัดลอกไฟล์และตั้งค่าเพื่อนำระบบไปใช้บน Google Apps Script ของสถาบัน</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Instructions */}
          <div className="space-y-4">
            <div className="bg-indigo-950/20 p-5 rounded-2xl border border-indigo-500/20 space-y-4">
              <h2 className="text-sm font-bold text-indigo-300 flex items-center gap-2">
                <Info className="h-4 w-4" />
                ขั้นตอนการติดตั้ง (Setup Guide)
              </h2>
              <ol className="text-xs text-slate-300 space-y-3 list-decimal pl-4 leading-relaxed">
                <li>ไปที่ <strong>Google Sheets</strong> ของโรงเรียน</li>
                <li>ไปที่เมนู <strong>Extensions &gt; Apps Script</strong></li>
                <li>คัดลอกโค้ดจากแท็บ <strong>Code.gs</strong> ด้านขวาไปวาง</li>
                <li>สร้างไฟล์ใหม่ชื่อ <strong>index.html</strong> ใน Apps Script</li>
                <li>คัดลอกโค้ดจากแท็บ <strong>index.html</strong> ไปวาง</li>
                <li>กดปุ่ม <strong>Deploy &gt; New Deployment</strong></li>
                <li>เลือกประเภท <strong>Web App</strong> และตั้งค่า "Who has access" เป็น "Anyone"</li>
                <li>คัดลอก URL ที่ได้มาใช้งานได้ทันที!</li>
              </ol>
            </div>
            
            <div className="bg-[#0A0C10]/40 p-5 rounded-2xl border border-elegant-border space-y-3">
              <h3 className="text-xs font-bold text-white mb-2">โครงสร้างที่แนะนำ</h3>
              <div className="flex items-center gap-2 text-[11px] text-slate-400 bg-black/30 p-2 rounded-lg font-mono">
                <span className="text-emerald-400">📄 Code.gs</span>
                <span>(Backend & Routing)</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-400 bg-black/30 p-2 rounded-lg font-mono">
                <span className="text-indigo-400">📄 index.html</span>
                <span>(Client Interface)</span>
              </div>
            </div>
          </div>

          {/* Code Tabs */}
          <div className="bg-[#050608] rounded-2xl border border-elegant-border overflow-hidden flex flex-col h-[500px]">
            <div className="flex bg-[#0A0C10] p-2 border-b border-elegant-border">
              <div className="flex-1 flex gap-2">
                <button className="px-3 py-1.5 bg-indigo-600/20 text-indigo-400 text-[11px] font-bold rounded-lg border border-indigo-600/30">
                  Code.gs
                </button>
                <button className="px-3 py-1.5 text-slate-500 text-[11px] font-bold hover:text-slate-300">
                  index.html
                </button>
              </div>
              <button 
                onClick={() => copyToClipboard(codeGS, 'gs')}
                className="p-1.5 text-slate-400 hover:text-white transition-colors"
              >
                {copied === 'gs' ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
            <pre className="p-4 text-[10px] text-slate-400 font-mono overflow-auto flex-1 leading-normal selection:bg-indigo-500/30">
              {codeGS}
            </pre>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-8 pt-6 border-t border-elegant-border flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-2">
            <span className="px-2 py-1 bg-yellow-500/10 text-yellow-400 text-[10px] font-bold rounded border border-yellow-500/20">
              ⚠️ คำแนะนำเพิ่มเติม
            </span>
            <p className="text-[10px] text-elegant-muted">
              สำหรับการส่งออก index.html ให้รันคำสั่ง <strong>npm run build</strong> ใน terminal แล้วคัดลอกเนื้อหาทั้งหมดในไฟล์ <strong>dist/index.html</strong>
            </p>
          </div>
          <button className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 px-6 rounded-xl transition-all flex items-center gap-2 cursor-pointer">
            <Download className="h-4 w-4" />
            ดาวน์โหลดโครงสร้างไฟล์ ZIP
          </button>
        </div>
      </div>
    </div>
  );
}

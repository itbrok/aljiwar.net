(function() {
    'use strict';

    // 1. Settings Configuration
    const STORAGE_KEY = 'custom_invoice_print_settings';
    const DEFAULT_SETTINGS = {
        totalItems: { show: true, name: "مجموع العناصر" },
        elements: { show: true, name: "عدد العناصر" },
        stickers: { show: true, name: "عدد الملصقات" },
        footer: { show: true },
        autoCloseAfterPrint: true
    };

    function getSettings() {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        return {
            totalItems: { ...DEFAULT_SETTINGS.totalItems, ...(saved.totalItems || {}) },
            elements: { ...DEFAULT_SETTINGS.elements, ...(saved.elements || {}) },
            stickers: { ...DEFAULT_SETTINGS.stickers, ...(saved.stickers || {}) },
            footer: { ...DEFAULT_SETTINGS.footer, ...(saved.footer || {}) },
            autoCloseAfterPrint: saved.autoCloseAfterPrint ?? DEFAULT_SETTINGS.autoCloseAfterPrint
        };
    }

    // 2. Inject Buttons into Dropdown Menu
    $(document).on('shown.bs.dropdown', '.btn-group', function () {
        const $menu = $(this).find('.dropdown-menu.dropdown-menu-left');

        if ($menu.find('.external-print').length) return; // Prevent duplicates

        $menu.prepend(`
            <li>
                <a href="#" class="external-print">
                    <i class="fas fa-print" style="color: #3c8dbc;"></i> طباعة خارجية (العميل)
                </a>
            </li>
            <li>
                <a href="#" class="external-print-packing">
                    <i class="fas fa-truck-loading" style="color: #27ae60;"></i> طباعة تعبئة (العمال)
                </a>
            </li>
            <li>
                <a href="#" class="external-print-doors">
                    <i class="fas fa-door-open" style="color: #8e44ad;"></i> فاتورة الأبواب
                </a>
            </li>
            <li>
                <a href="#" class="external-print-settings">
                    <i class="fas fa-cog" style="color: #f39c12;"></i> إعدادات الطباعة
                </a>
            </li>
            <li class="divider"></li>
        `);
    });

    // 3. Inject and Handle the Settings Modal
    $(document).on('click', '.external-print-settings', function(e) {
        e.preventDefault();

        if ($('#custom-print-modal').length === 0) {
            const modalHTML = `
                <div id="custom-print-modal" style="display:none; position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.5); backdrop-filter:blur(4px); z-index:999999; justify-content:center; align-items:center; font-family:inherit;" dir="rtl">
                    <div style="background:#fff; padding:25px; border-radius:12px; width:460px; max-width:90%; box-shadow:0 10px 30px rgba(0,0,0,0.2);">
                        <h3 style="margin-top:0; margin-bottom:5px; color:#333; font-size:18px;">إعدادات الطباعة الخارجية والتعبئة</h3>
                        <p style="color:#666; font-size:13px; margin-bottom:20px;">قم بتغيير الأسماء أو إخفاء الحقول في أسفل الفاتورة:</p>
                        
                        <div style="background:#f9f9f9; padding:15px; border-radius:8px; margin-bottom:15px;">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                                <label style="display:flex; align-items:center; cursor:pointer; margin:0; font-size:14px; color:#333;">
                                    <input type="checkbox" id="sett-total-show" style="margin-left:8px; width:16px; height:16px;"> إظهار (مجموع الكمية الكلي)
                                </label>
                                <input type="text" id="sett-total-name" style="padding:6px 10px; border:1px solid #ccc; border-radius:4px; width:160px; font-size:13px;" placeholder="الاسم...">
                            </div>
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                                <label style="display:flex; align-items:center; cursor:pointer; margin:0; font-size:14px; color:#333;">
                                    <input type="checkbox" id="sett-elem-show" style="margin-left:8px; width:16px; height:16px;"> إظهار (المرتبطة بالارتفاع 1)
                                </label>
                                <input type="text" id="sett-elem-name" style="padding:6px 10px; border:1px solid #ccc; border-radius:4px; width:160px; font-size:13px;" placeholder="الاسم...">
                            </div>
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px;">
                                <label style="display:flex; align-items:center; cursor:pointer; margin:0; font-size:14px; color:#333;">
                                    <input type="checkbox" id="sett-stick-show" style="margin-left:8px; width:16px; height:16px;"> إظهار (المرتبطة بالارتفاع 2)
                                </label>
                                <input type="text" id="sett-stick-name" style="padding:6px 10px; border:1px solid #ccc; border-radius:4px; width:160px; font-size:13px;" placeholder="الاسم...">
                            </div>
                            <div style="border-top:1px dashed #ddd; padding-top:14px; display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
                                <label style="display:flex; align-items:center; cursor:pointer; margin:0; font-size:14px; color:#333; font-weight:bold;">
                                    <input type="checkbox" id="sett-footer-show" style="margin-left:8px; width:16px; height:16px;"> إظهار الفوتر (الختومات، الباركود، ومعلومات الشركة)
                                </label>
                            </div>
                            <div style="border-top:1px dashed #ddd; padding-top:14px; display:flex; justify-content:space-between; align-items:center;">
                                <label style="display:flex; align-items:center; cursor:pointer; margin:0; font-size:14px; color:#333; font-weight:bold;">
                                    <input type="checkbox" id="sett-auto-close" style="margin-left:8px; width:16px; height:16px;"> إغلاق صفحة الطباعة تلقائياً بعد أمر الطباعة
                                </label>
                            </div>
                        </div>
                        
                        <div style="display:flex; justify-content:flex-end; gap:10px;">
                            <button id="sett-close-btn" style="padding:8px 16px; border:none; background:#e0e0e0; color:#333; border-radius:6px; cursor:pointer; font-weight:bold;">إلغاء</button>
                            <button id="sett-save-btn" style="padding:8px 16px; border:none; background:#3c8dbc; color:#fff; border-radius:6px; cursor:pointer; font-weight:bold;">حفظ</button>
                        </div>
                    </div>
                </div>
            `;
            $('body').append(modalHTML);

            $('#sett-close-btn').on('click', () => $('#custom-print-modal').hide());
            
            $('#sett-save-btn').on('click', () => {
                const newSettings = {
                    totalItems: {
                        show: $('#sett-total-show').is(':checked'),
                        name: $('#sett-total-name').val().trim() || "مجموع العناصر"
                    },
                    elements: {
                        show: $('#sett-elem-show').is(':checked'),
                        name: $('#sett-elem-name').val().trim() || "عدد العناصر"
                    },
                    stickers: {
                        show: $('#sett-stick-show').is(':checked'),
                        name: $('#sett-stick-name').val().trim() || "عدد الملصقات"
                    },
                    footer: {
                        show: $('#sett-footer-show').is(':checked')
                    },
                    autoCloseAfterPrint: $('#sett-auto-close').is(':checked')
                };
                localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings));
                $('#custom-print-modal').hide();
                if(typeof toastr !== 'undefined') toastr.success("تم حفظ إعدادات الطباعة بنجاح");
            });
        }

        const currentConfig = getSettings();
        $('#sett-total-show').prop('checked', currentConfig.totalItems.show);
        $('#sett-total-name').val(currentConfig.totalItems.name);
        $('#sett-elem-show').prop('checked', currentConfig.elements.show);
        $('#sett-elem-name').val(currentConfig.elements.name);
        $('#sett-stick-show').prop('checked', currentConfig.stickers.show);
        $('#sett-stick-name').val(currentConfig.stickers.name);
        $('#sett-footer-show').prop('checked', currentConfig.footer.show);
        $('#sett-auto-close').prop('checked', currentConfig.autoCloseAfterPrint);
        $('#custom-print-modal').css('display', 'flex');
    });

    // 4. Main Print Logic (Handles External, Packing, and Doors Invoices)
    $(document).on('click', '.external-print, .external-print-packing, .external-print-doors', async function (e) {
        e.preventDefault();

        const isPackingMode = $(this).hasClass('external-print-packing');
        const isDoorsMode = $(this).hasClass('external-print-doors');

        const $menu = $(this).closest('.dropdown-menu');
        const href = $menu.find('a.print-invoice').data('href');
        if (!href) return;

        const match = href.match(/sells\/(\d+)/);
        if (!match) return;

        const sellId = match[1];
        const config = getSettings();

        try {
            const res = await fetch(`/sells/${sellId}/print`, {
                method: "GET",
                headers: { "X-Requested-With": "XMLHttpRequest" },
                credentials: "include"
            });

            const data = await res.json();
            const parser = new DOMParser();
            const doc = parser.parseFromString(data.receipt.html_content, 'text/html');

            const getNumber = (text) => {
                if (!text) return 0;
                const val = parseFloat(text.replace(/[^\d.-]/g, ''));
                return isNaN(val) ? 0 : val;
            };

            const hasValidQty = (text) => {
                if (!text) return false;
                const cleaned = text.replace(/[^\d.-]/g, '').trim();
                if (!cleaned) return false;
                const val = parseFloat(cleaned);
                return !isNaN(val);
            };

            /* === IDENTIFY COLUMNS === */
            let noIndex = -1;
            let heightIndex = -1;
            let priceIndex = -1;
            let subtotalIndex = -1;
            let removeIndexes = [];

            doc.querySelectorAll('thead tr > *').forEach((cell, i) => {
                const rawText = cell.textContent.trim();
                const text = rawText.toUpperCase();

                if (text.includes('NO') || rawText.includes('الكمية') || rawText.includes('كمية')) {
                    if (noIndex === -1) noIndex = i;
                }
                if (text.includes('HEIGHT') || rawText.includes('ارتفاع')) {
                    heightIndex = i;
                }
                if (rawText.includes('سعر') || text.includes('PRICE') || text.includes('UNIT PRICE')) {
                    priceIndex = i;
                }
                if (rawText.includes('المجموع') || rawText.includes('الإجمالي') || rawText.includes('الاجمالي') || text.includes('SUBTOTAL')) {
                    subtotalIndex = i;
                }

                // Remove Area (الذرعة) for all modes
                if (rawText.includes('الذرعة')) {
                    removeIndexes.push(i);
                }

                // Remove Price only if NOT in Doors mode
                if (!isDoorsMode && (rawText.includes('سعر') || text.includes('PRICE') || text.includes('UNIT PRICE'))) {
                    removeIndexes.push(i);
                }

                // If it's a Packing Print, also remove the Subtotal column
                if (isPackingMode && (rawText.includes('المجموع') || text.includes('SUBTOTAL'))) {
                    removeIndexes.push(i);
                }
            });

            /* === DO MATH & HANDLE EMPTY QUANTITY ROWS IN DOORS MODE (Before deleting columns) === */
            let totalNO = 0;
            let elementsWithHeightCount = 0;

            doc.querySelectorAll('tbody tr').forEach(row => {
                const noCell = noIndex !== -1 ? row.children[noIndex] : null;
                const heightCell = heightIndex !== -1 ? row.children[heightIndex] : null;

                const qtyPresent = noCell ? hasValidQty(noCell.textContent) : false;

                if (isDoorsMode && !qtyPresent) {
                    if (priceIndex !== -1 && row.children[priceIndex]) {
                        row.children[priceIndex].textContent = '';
                    }
                    if (subtotalIndex !== -1 && row.children[subtotalIndex]) {
                        row.children[subtotalIndex].textContent = '';
                    }
                }

                if (noCell && qtyPresent) {
                    const noVal = getNumber(noCell.textContent);
                    totalNO += noVal;

                    if (heightCell) {
                        const heightVal = getNumber(heightCell.textContent);
                        if (heightVal > 0) elementsWithHeightCount += noVal;
                    }
                }
            });

            /* === UPDATE HEADER NAMES (Doors Price Label + Height/Model Swap) === */
            doc.querySelectorAll('thead tr > *').forEach((cell, i) => {
                const text = cell.textContent.trim();

                if (isDoorsMode && i === priceIndex) {
                    cell.textContent = 'السعر';
                    return;
                }

                if (text.toLowerCase() === 'height' || text === 'ارتفاع') {
                    cell.textContent = 'Model';
                } else if (text.toLowerCase() === 'model' || text === 'مودل') {
                    cell.textContent = 'Height';
                }
            });

            /* === REMOVE UNWANTED COLUMNS === */
            removeIndexes = [...new Set(removeIndexes)].sort((a, b) => b - a); // Delete backwards

            const headerRow = doc.querySelector('thead tr');
            if (headerRow) {
                removeIndexes.forEach(idx => { if (headerRow.children[idx]) headerRow.children[idx].remove(); });
            }

            doc.querySelectorAll('tbody tr').forEach(row => {
                removeIndexes.forEach(idx => { if (row.children[idx]) row.children[idx].remove(); });
            });

            // Remove standard area total
            doc.querySelectorAll('tr').forEach(row => {
                const th = row.querySelector('th');
                if (th && th.textContent.trim() === 'مجموع الذرعة M2') row.remove();
            });

            /* === APPLY PREFERENCES & INJECT ROWS === */
            let itemsTotalRow = null;
            let invoiceTotalRow = null;

            doc.querySelectorAll('tr').forEach(row => {
                const text = row.textContent.trim().toLowerCase();
                if (text.includes('مجموع العناصر') || text.includes('total quantity')) itemsTotalRow = row;
                if (text.includes('مجموع الفاتوره') || text.includes('مجموع الفاتورة')) invoiceTotalRow = row;
            });

            // Format standard "Total Items"
            if (itemsTotalRow) {
                if (!config.totalItems.show) {
                    itemsTotalRow.remove();
                    itemsTotalRow = null;
                } else {
                    const th = itemsTotalRow.querySelector('th');
                    const td = itemsTotalRow.querySelector('td');
                    if (th) th.innerHTML = `<strong>${config.totalItems.name}:</strong>`;
                    if (td) td.textContent = totalNO.toFixed(2);
                }
            }

            // Inject the Custom Rows above Invoice Total
            if (invoiceTotalRow) {
                const templateRow = itemsTotalRow ? itemsTotalRow : invoiceTotalRow;

                const createNewRow = (label, value) => {
                    const newRow = templateRow.cloneNode(true);
                    newRow.className = '';
                    const th = newRow.querySelector('th');
                    const td = newRow.querySelector('td');
                    if (th) th.innerHTML = `<strong>${label}:</strong>`;
                    if (td) td.innerHTML = `<strong>${value}</strong>`;
                    return newRow;
                };

                if (config.elements.show) {
                    const elementRow = createNewRow(config.elements.name, elementsWithHeightCount);
                    invoiceTotalRow.parentNode.insertBefore(elementRow, invoiceTotalRow);
                }

                if (config.stickers.show) {
                    const stickerRow = createNewRow(config.stickers.name, elementsWithHeightCount);
                    invoiceTotalRow.parentNode.insertBefore(stickerRow, invoiceTotalRow);
                }
            }

            /* === PACKING MODE FINANCIAL SCRUBBING === */
            if (isPackingMode) {
                const moneyKeywords = ['عربون', 'مسدد', 'الباقي', 'ديون', 'مجموع الفاتوره', 'مجموع الفاتورة', 'الضريبة', 'خصم'];

                doc.querySelectorAll('tr').forEach(row => {
                    const text = row.textContent.trim();
                    if (moneyKeywords.some(keyword => text.includes(keyword))) {
                        row.remove();
                    }
                });
            }

            /* === CURRENCY FORMATTING BY PRINT MODE === */
            {
                const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
                let textNode;
                const currencyLabel = isPackingMode ? 'د.ع' : (isDoorsMode ? 'د.ع' : '
            /* === NUMBER FORMATTING FOR ALL PRINT MODES === */
            // Remove only a trailing .00; keep meaningful decimals such as .50 unchanged.
            {
                const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
                let textNode;
                while ((textNode = walker.nextNode())) {
                    textNode.nodeValue = textNode.nodeValue.replace(/(\d[\d,]*)\.00\b/g, '$1');
                }
            }

            /* === FOOTER VISIBILITY === */
            // When disabled, remove the final two top-level DIV blocks from the receipt HTML.
            if (!config.footer.show) {
                const mainDivs = Array.from(doc.body.children).filter(
                    element => element.tagName === 'DIV'
                );
                mainDivs.slice(-2).forEach(element => element.remove());
            }

            /* === FIX HEADER COLORS === */
            const headers = doc.querySelectorAll('thead th');
            let headerClass = ''; let headerBg = ''; let headerColor = '';

            headers.forEach(th => {
                if (th.textContent.trim() === '#') {
                    headerClass = th.className;
                    headerBg = th.style.backgroundColor;
                    headerColor = th.style.color;
                }
            });

            headers.forEach(th => {
                if (headerClass) th.className = headerClass;
                if (headerBg) th.style.setProperty('background-color', headerBg, 'important');
                if (headerColor) th.style.setProperty('color', headerColor, 'important');

                if (!headerClass && !headerBg) {
                    th.style.setProperty('background-color', '#3c8dbc', 'important');
                    th.style.setProperty('color', '#ffffff', 'important');
                }
            });

            /* === OPEN PRINT WINDOW === */
            const printWindow = window.open('', '_blank');
            const pageTitle = isPackingMode
                ? 'طباعة تعبئة'
                : (isDoorsMode ? 'فاتورة الأبواب' : 'طباعة خارجية');

            printWindow.document.write(`
                <html>
                    <head>
                        <title>${pageTitle}</title>
                        <link rel="stylesheet" href="https://akn.roiq.dev/css/vendor.css?v=478">
                        <link rel="stylesheet" href="https://akn.roiq.dev/css/rtl.css?v=478">
                        <link rel="stylesheet" href="https://akn.roiq.dev/css/app.id.css?v=478">
                        <style>
                            @media print {
                                * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                            }
                        </style>
                    </head>
                    <body>
                        ${doc.body.innerHTML}
                        <script>
                            window.onload = () => {
                                setTimeout(() => {
                                    window.print();
                                    ${config.autoCloseAfterPrint ? 'window.close();' : ''}
                                }, 300);
                            };
                        <\/script>
                    </body>
                </html>
            `);

            printWindow.document.close();
            printWindow.focus();

        } catch (err) {
            console.error(err);
            alert('فشل في الطباعة - يرجى التحقق من الاتصال');
        }
    });
})();
);
                while ((textNode = walker.nextNode())) {
                    if (textNode.nodeValue.includes('
            /* === NUMBER FORMATTING FOR ALL PRINT MODES === */
            // Remove only a trailing .00; keep meaningful decimals such as .50 unchanged.
            {
                const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
                let textNode;
                while ((textNode = walker.nextNode())) {
                    textNode.nodeValue = textNode.nodeValue.replace(/(\d[\d,]*)\.00\b/g, '$1');
                }
            }

            /* === FOOTER VISIBILITY === */
            // When disabled, remove the final two top-level DIV blocks from the receipt HTML.
            if (!config.footer.show) {
                const mainDivs = Array.from(doc.body.children).filter(
                    element => element.tagName === 'DIV'
                );
                mainDivs.slice(-2).forEach(element => element.remove());
            }

            /* === FIX HEADER COLORS === */
            const headers = doc.querySelectorAll('thead th');
            let headerClass = ''; let headerBg = ''; let headerColor = '';

            headers.forEach(th => {
                if (th.textContent.trim() === '#') {
                    headerClass = th.className;
                    headerBg = th.style.backgroundColor;
                    headerColor = th.style.color;
                }
            });

            headers.forEach(th => {
                if (headerClass) th.className = headerClass;
                if (headerBg) th.style.setProperty('background-color', headerBg, 'important');
                if (headerColor) th.style.setProperty('color', headerColor, 'important');

                if (!headerClass && !headerBg) {
                    th.style.setProperty('background-color', '#3c8dbc', 'important');
                    th.style.setProperty('color', '#ffffff', 'important');
                }
            });

            /* === OPEN PRINT WINDOW === */
            const printWindow = window.open('', '_blank');
            const pageTitle = isPackingMode
                ? 'طباعة تعبئة'
                : (isDoorsMode ? 'فاتورة الأبواب' : 'طباعة خارجية');

            printWindow.document.write(`
                <html>
                    <head>
                        <title>${pageTitle}</title>
                        <link rel="stylesheet" href="https://akn.roiq.dev/css/vendor.css?v=478">
                        <link rel="stylesheet" href="https://akn.roiq.dev/css/rtl.css?v=478">
                        <link rel="stylesheet" href="https://akn.roiq.dev/css/app.id.css?v=478">
                        <style>
                            @media print {
                                * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                            }
                        </style>
                    </head>
                    <body>
                        ${doc.body.innerHTML}
                        <script>
                            window.onload = () => {
                                setTimeout(() => {
                                    window.print();
                                    ${config.autoCloseAfterPrint ? 'window.close();' : ''}
                                }, 300);
                            };
                        <\/script>
                    </body>
                </html>
            `);

            printWindow.document.close();
            printWindow.focus();

        } catch (err) {
            console.error(err);
            alert('فشل في الطباعة - يرجى التحقق من الاتصال');
        }
    });
})();
) || textNode.nodeValue.includes('د.ع')) {
                        textNode.nodeValue = textNode.nodeValue
                            .replace(/\$/g, currencyLabel)
                            .replace(/د\.ع/g, currencyLabel);
                    }
                }
            }

            /* === NUMBER FORMATTING FOR ALL PRINT MODES === */
            // Remove only a trailing .00; keep meaningful decimals such as .50 unchanged.
            {
                const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
                let textNode;
                while ((textNode = walker.nextNode())) {
                    textNode.nodeValue = textNode.nodeValue.replace(/(\d[\d,]*)\.00\b/g, '$1');
                }
            }

            /* === FOOTER VISIBILITY === */
            // When disabled, remove the final two top-level DIV blocks from the receipt HTML.
            if (!config.footer.show) {
                const mainDivs = Array.from(doc.body.children).filter(
                    element => element.tagName === 'DIV'
                );
                mainDivs.slice(-2).forEach(element => element.remove());
            }

            /* === FIX HEADER COLORS === */
            const headers = doc.querySelectorAll('thead th');
            let headerClass = ''; let headerBg = ''; let headerColor = '';

            headers.forEach(th => {
                if (th.textContent.trim() === '#') {
                    headerClass = th.className;
                    headerBg = th.style.backgroundColor;
                    headerColor = th.style.color;
                }
            });

            headers.forEach(th => {
                if (headerClass) th.className = headerClass;
                if (headerBg) th.style.setProperty('background-color', headerBg, 'important');
                if (headerColor) th.style.setProperty('color', headerColor, 'important');

                if (!headerClass && !headerBg) {
                    th.style.setProperty('background-color', '#3c8dbc', 'important');
                    th.style.setProperty('color', '#ffffff', 'important');
                }
            });

            /* === OPEN PRINT WINDOW === */
            const printWindow = window.open('', '_blank');
            const pageTitle = isPackingMode
                ? 'طباعة تعبئة'
                : (isDoorsMode ? 'فاتورة الأبواب' : 'طباعة خارجية');

            printWindow.document.write(`
                <html>
                    <head>
                        <title>${pageTitle}</title>
                        <link rel="stylesheet" href="https://akn.roiq.dev/css/vendor.css?v=478">
                        <link rel="stylesheet" href="https://akn.roiq.dev/css/rtl.css?v=478">
                        <link rel="stylesheet" href="https://akn.roiq.dev/css/app.id.css?v=478">
                        <style>
                            @media print {
                                * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                            }
                        </style>
                    </head>
                    <body>
                        ${doc.body.innerHTML}
                        <script>
                            window.onload = () => {
                                setTimeout(() => {
                                    window.print();
                                    ${config.autoCloseAfterPrint ? 'window.close();' : ''}
                                }, 300);
                            };
                        <\/script>
                    </body>
                </html>
            `);

            printWindow.document.close();
            printWindow.focus();

        } catch (err) {
            console.error(err);
            alert('فشل في الطباعة - يرجى التحقق من الاتصال');
        }
    });
})();

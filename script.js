// Arabic Date Converter - Main JavaScript File

// Global variables
let currentLang = 'ar';

// Arabic month mapping
const arabicMonths = {
    'يناير': 1,
    'فبراير': 2,
    'مارس': 3,
    'ابريل': 4,
    'أبريل': 4,
    'مايو': 5,
    'يونيو': 6,
    'يوليو': 7,
    'أغسطس': 8,
    'سبتمبر': 9,
    'أكتوبر': 10,
    'اكتوبر': 10,
    'نوفمبر': 11,
    'ديسمبر': 12
};

// English month mapping
const englishMonths = {
    'january': 1,
    'jan': 1,
    'february': 2,
    'feb': 2,
    'march': 3,
    'mar': 3,
    'april': 4,
    'apr': 4,
    'may': 5,
    'june': 6,
    'jun': 6,
    'july': 7,
    'jul': 7,
    'august': 8,
    'aug': 8,
    'september': 9,
    'sep': 9,
    'sept': 9,
    'october': 10,
    'oct': 10,
    'november': 11,
    'nov': 11,
    'december': 12,
    'dec': 12
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeLanguageSwitcher();
    initializeTheme();
    switchLanguage('ar');
});

// Language switcher functionality
function initializeLanguageSwitcher() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            if (lang) {
                switchLanguage(lang);
            }
        });
    });
}

// Theme handling
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    setTheme(initialTheme);

    const toggle = document.getElementById('themeToggle');
    if (toggle) {
        toggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme') || 'light';
            const next = current === 'dark' ? 'light' : 'dark';
            setTheme(next);
        });
    }
}

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
}

function switchLanguage(lang) {
    currentLang = lang;
    
    // Update active button
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    
    // Update direction and lang attribute
    document.documentElement.lang = lang;
    document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
    
    // Update all translated elements
    document.querySelectorAll('[data-key]').forEach(el => {
        const key = el.dataset.key;
        if (translations[lang] && translations[lang][key]) {
            el.textContent = translations[lang][key];
        }
    });
    
    // Update placeholders
    document.querySelectorAll('[data-placeholder-key]').forEach(el => {
        const key = el.dataset.placeholderKey;
        if (translations[lang] && translations[lang][key]) {
            el.placeholder = translations[lang][key];
        }
    });
}

// Main conversion function
function convertDates() {
    const input = document.getElementById('inputDates').value.trim();
    const defaultYear = document.getElementById('yearInput').value || '2024';
    
    if (!input) {
        showToast(translations[currentLang].toastEnterDates, 'error');
        return;
    }
    
    const lines = input.split('\n').filter(line => line.trim());
    const results = [];
    let successCount = 0;
    let errorCount = 0;
    
    lines.forEach((line, index) => {
        try {
            const converted = convertSingleDate(line.trim(), defaultYear);
            results.push(converted);
            successCount++;
        } catch (error) {
            results.push(`${translations[currentLang].errorPrefix} ${index + 1}: ${line}`);
            errorCount++;
        }
    });
    
    document.getElementById('outputDates').value = results.join('\n');
    
    // Update statistics
    updateStats(lines.length, successCount, errorCount);
    
    // Show success message
    const successMsg = translations[currentLang].toastSuccess
        .replace('{success}', successCount)
        .replace('{total}', lines.length);
    showToast(successMsg, 'success');
}

// Convert a single date string
function convertSingleDate(dateStr, defaultYear) {
    // Check if it's already in dd-mm-yyyy or d-m-yyyy format
    const dashFormat = dateStr.match(/^(\d{1,2})-(\d{1,2})-(\d{4})$/);
    if (dashFormat) {
        const day = dashFormat[1].padStart(2, '0');
        const month = dashFormat[2].padStart(2, '0');
        const year = dashFormat[3];
        return `${day}/${month}/${year}`;
    }
    
    // Check if it's already in dd/mm/yyyy or d/m/yyyy format
    const slashFormat = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (slashFormat) {
        const day = slashFormat[1].padStart(2, '0');
        const month = slashFormat[2].padStart(2, '0');
        const year = slashFormat[3];
        return `${day}/${month}/${year}`;
    }
    
    // Clean the date string
    dateStr = dateStr.replace(/[()]/g, ' ')
                    .replace(/،/g, ' ')
                    .replace(/\s+/g, ' ')
                    .trim();
    
    let day = null;
    let month = null;
    let year = null;
    
    // Extract numbers from the date string
    const numbers = dateStr.match(/\d+/g);
    
    // Find Arabic month name
    for (let monthName in arabicMonths) {
        if (dateStr.includes(monthName)) {
            month = arabicMonths[monthName];
            break;
        }
    }
    
    // Find English month name (case insensitive)
    if (month === null) {
        const lowerDateStr = dateStr.toLowerCase();
        for (let monthName in englishMonths) {
            if (lowerDateStr.includes(monthName)) {
                month = englishMonths[monthName];
                break;
            }
        }
    }
    
    // Process numbers to find day and year
    if (numbers && numbers.length > 0) {
        for (let num of numbers) {
            const numInt = parseInt(num);
            
            // Check if it's a year (4 digits or between 1900-2100)
            if (numInt >= 1900 && numInt <= 2100) {
                year = numInt;
            }
            // Check if it's a day (1-31) and we haven't found day yet
            else if (numInt >= 1 && numInt <= 31 && day === null) {
                day = numInt;
            }
        }
    }
    
    // Use default year if not found
    if (year === null) {
        year = defaultYear;
    }
    
    // Validate required fields
    if (day === null || month === null) {
        throw new Error('Invalid date format');
    }
    
    // Format as dd/mm/yyyy
    const formattedDay = day.toString().padStart(2, '0');
    const formattedMonth = month.toString().padStart(2, '0');
    
    return `${formattedDay}/${formattedMonth}/${year}`;
}

// Update statistics display
function updateStats(total, success, errors) {
    document.getElementById('stats').style.display = 'grid';
    document.getElementById('totalCount').textContent = total;
    document.getElementById('successCount').textContent = success;
    document.getElementById('errorCount').textContent = errors;
}

// Clear all data
function clearAll() {
    document.getElementById('inputDates').value = '';
    document.getElementById('outputDates').value = '';
    document.getElementById('stats').style.display = 'none';
    showToast(translations[currentLang].toastCleared, 'info');
}

// Copy results to clipboard
function copyResults() {
    const output = document.getElementById('outputDates').value;
    
    if (!output) {
        showToast(translations[currentLang].toastNoResults, 'error');
        return;
    }
    
    navigator.clipboard.writeText(output).then(() => {
        showToast(translations[currentLang].toastCopied, 'success');
    }).catch(() => {
        showToast(translations[currentLang].toastCopyFailed, 'error');
    });
}

// Download results as Excel file
function downloadExcel() {
    const output = document.getElementById('outputDates').value;
    
    if (!output) {
        showToast(translations[currentLang].toastNoResultsDownload, 'error');
        return;
    }
    
    try {
        // Split output into lines
        const lines = output.split('\n').filter(line => line.trim());
        
        // Create workbook and worksheet
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet([
            [currentLang === 'ar' ? 'التواريخ المحولة' : 'Converted Dates'],
            ...lines.map(line => [line])
        ]);
        
        // Set column width
        ws['!cols'] = [{ wch: 20 }];
        
        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(wb, ws, currentLang === 'ar' ? 'التواريخ' : 'Dates');
        
        // Generate filename with current date
        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const filename = `arabic-dates-${dateStr}.xlsx`;
        
        // Download the file
        XLSX.writeFile(wb, filename);
        
        showToast(translations[currentLang].toastDownloaded, 'success');
    } catch (error) {
        console.error('Error creating Excel file:', error);
        showToast('Error creating Excel file', 'error');
    }
}

// Show toast notification
function showToast(message, type) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    
    // Set background color based on type
    switch (type) {
        case 'error':
            toast.style.background = 'rgba(239, 68, 68, 0.95)';
            break;
        case 'info':
            toast.style.background = 'rgba(59, 130, 246, 0.95)';
            break;
        case 'success':
        default:
            toast.style.background = 'rgba(16, 185, 129, 0.95)';
            break;
    }
    
    toast.style.display = 'block';
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
        toast.style.display = 'none';
    }, 3000);
}

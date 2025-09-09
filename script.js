// Timetable App JavaScript

// Global variables
let currentDay = 'Monday';
let currentEditingSlot = null;
let selectedColor = '#667eea';
let bulkSelectedColor = '#667eea';

// Time configuration settings
let timeSettings = {
    startTime: '06:30',
    endTime: '15:00',
    slotDuration: 30 // minutes
};

// Theme settings
let themeSettings = {
    primaryColor: '#667eea',
    secondaryColor: '#764ba2',
    themeName: 'default'
};

let timetableSettings = {
    title: 'My Timetable'
};

// Color palette
const colors = [
    '#667eea', '#764ba2', '#4facfe', '#00f2fe',
    '#f093fb', '#f5576c', '#a8edea', '#fed6e3',
    '#96fbc4', '#f9f871', '#ffecd2', '#fcb69f'
];

// Generate time slots with custom intervals
function generateTimeSlots() {
    // Custom time intervals as specified by user
    const customTimeSlots = [
        '7:00 - 7:30',
        '7:30 - 8:00',
        '8:00 - 9:00',
        '9:00 - 10:00',
        '10:00 - 10:30',
        '10:30 - 11:30',
        '11:30 - 12:30',
        '12:30 - 1:00',
        '1:00 - 2:00',
        '2:00 - 3:00'
    ];
    
    const slots = [];
    
    customTimeSlots.forEach(timeSlot => {
        slots.push({
            time: timeSlot,
            subject: '',
            teacher: '',
            room: '',
            color: '#dee2e6'
        });
    });
    
    return slots;
}

// Get default time slots
function getDefaultTimeSlots() {
    return generateTimeSlots();
}

// Initialize timetable data
function initializeTimetableData() {
    const defaultSlots = getDefaultTimeSlots();
    return {
        'Monday': JSON.parse(JSON.stringify(defaultSlots)),
        'Tuesday': JSON.parse(JSON.stringify(defaultSlots)),
        'Wednesday': JSON.parse(JSON.stringify(defaultSlots)),
        'Thursday': JSON.parse(JSON.stringify(defaultSlots)),
        'Friday': JSON.parse(JSON.stringify(defaultSlots))
    };
}

let timetableData = initializeTimetableData();

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadSettingsFromLocalStorage();
    initializeColorPalettes();
    renderTimeSlots();
    loadFromLocalStorage();
});

// Update time settings
function updateTimeSettings(startTime, endTime, slotDuration) {
    timeSettings.startTime = startTime;
    timeSettings.endTime = endTime;
    timeSettings.slotDuration = slotDuration;
    
    // Regenerate timetable with new time slots
    timetableData = initializeTimetableData();
    renderTimeSlots();
    saveSettingsToLocalStorage();
    showToast('Time settings updated successfully!', 'success');
}

// Update theme settings
function updateThemeSettings(primaryColor, secondaryColor, themeName) {
    themeSettings.primaryColor = primaryColor;
    themeSettings.secondaryColor = secondaryColor;
    themeSettings.themeName = themeName;
    
    applyTheme();
    saveSettingsToLocalStorage();
    showToast('Theme updated successfully!', 'success');
}

// Apply theme to the page
function applyTheme() {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', themeSettings.primaryColor);
    root.style.setProperty('--secondary-color', themeSettings.secondaryColor);
    
    // Update body background gradient
    document.body.style.background = `linear-gradient(135deg, ${themeSettings.primaryColor} 0%, ${themeSettings.secondaryColor} 100%)`;
}

// Initialize color palettes
function initializeColorPalettes() {
    const editPalette = document.getElementById('color-palette');
    const bulkPalette = document.getElementById('bulk-color-palette');
    
    colors.forEach(color => {
        // Edit dialog palette
        const colorDiv = document.createElement('div');
        colorDiv.className = 'color-option';
        colorDiv.style.backgroundColor = color;
        colorDiv.onclick = () => selectColor(color);
        editPalette.appendChild(colorDiv);
        
        // Bulk dialog palette (first 6 colors)
        if (colors.indexOf(color) < 6) {
            const bulkColorDiv = document.createElement('div');
            bulkColorDiv.className = 'color-option';
            bulkColorDiv.style.backgroundColor = color;
            bulkColorDiv.onclick = () => selectBulkColor(color);
            bulkPalette.appendChild(bulkColorDiv);
        }
    });
    
    // Set default selections
    editPalette.children[0].classList.add('selected');
    bulkPalette.children[0].classList.add('selected');
}

// Switch day tab
function switchDay(day) {
    currentDay = day;
    
    // Update tab appearance
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector(`[data-day="${day}"]`).classList.add('active');
    
    // Update day title
    document.getElementById('current-day').textContent = day;
    
    // Render time slots for the selected day
    renderTimeSlots();
}

// Render time slots for current day
function renderTimeSlots() {
    const container = document.getElementById('time-slots');
    container.innerHTML = '';
    
    timetableData[currentDay].forEach((slot, index) => {
        const slotElement = createTimeSlotElement(slot, index);
        container.appendChild(slotElement);
    });
}

// Create time slot element
function createTimeSlotElement(slot, index) {
    const div = document.createElement('div');
    div.className = 'time-slot';
    div.onclick = () => editTimeSlot(index);
    
    const lightColor = lightenColor(slot.color, 20);
    
    div.innerHTML = `
        <div class="time-slot-content" style="background: linear-gradient(135deg, ${lightColor}, ${slot.color})">
            <div class="time-slot-indicator"></div>
            <div class="time-slot-info">
                <div class="time-slot-time">${slot.time}</div>
                <div class="time-slot-subject">${slot.subject || 'Tap to add subject'}</div>
                ${slot.teacher ? `<div class="time-slot-teacher">Teacher: ${slot.teacher}</div>` : ''}
                ${slot.room ? `<div class="time-slot-room">Room: ${slot.room}</div>` : ''}
            </div>
            <div class="time-slot-edit">
                <span class="material-icons">edit</span>
            </div>
        </div>
    `;
    
    return div;
}

// Lighten color utility function
function lightenColor(color, percent) {
    const num = parseInt(color.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
        (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
        (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
}

// Edit time slot
function editTimeSlot(index) {
    currentEditingSlot = index;
    const slot = timetableData[currentDay][index];
    
    // Populate dialog fields
    document.getElementById('subject-input').value = slot.subject;
    document.getElementById('teacher-input').value = slot.teacher;
    document.getElementById('room-input').value = slot.room;
    document.getElementById('dialog-title').textContent = `Edit ${slot.time}`;
    
    // Select current color
    selectColor(slot.color);
    
    // Show dialog
    document.getElementById('edit-dialog').classList.add('show');
}

// Select color in edit dialog
function selectColor(color) {
    selectedColor = color;
    document.querySelectorAll('#color-palette .color-option').forEach(option => {
        option.classList.remove('selected');
        if (option.style.backgroundColor === color || rgbToHex(option.style.backgroundColor) === color) {
            option.classList.add('selected');
        }
    });
}

// Select color in bulk dialog
function selectBulkColor(color) {
    bulkSelectedColor = color;
    document.querySelectorAll('#bulk-color-palette .color-option').forEach(option => {
        option.classList.remove('selected');
        if (option.style.backgroundColor === color || rgbToHex(option.style.backgroundColor) === color) {
            option.classList.add('selected');
        }
    });
}

// Convert RGB to Hex
function rgbToHex(rgb) {
    if (rgb.startsWith('#')) return rgb;
    const result = rgb.match(/\d+/g);
    if (!result) return rgb;
    return "#" + ((1 << 24) + (parseInt(result[0]) << 16) + (parseInt(result[1]) << 8) + parseInt(result[2])).toString(16).slice(1);
}

// Save time slot
function saveTimeSlot() {
    if (currentEditingSlot === null) return;
    
    const subject = document.getElementById('subject-input').value;
    const teacher = document.getElementById('teacher-input').value;
    const room = document.getElementById('room-input').value;
    
    timetableData[currentDay][currentEditingSlot] = {
        ...timetableData[currentDay][currentEditingSlot],
        subject,
        teacher,
        room,
        color: selectedColor
    };
    
    renderTimeSlots();
    closeDialog();
    saveToLocalStorage();
}

// Clear time slot
function clearTimeSlot() {
    if (currentEditingSlot === null) return;
    
    timetableData[currentDay][currentEditingSlot] = {
        ...timetableData[currentDay][currentEditingSlot],
        subject: '',
        teacher: '',
        room: '',
        color: '#dee2e6'
    };
    
    renderTimeSlots();
    closeDialog();
    saveToLocalStorage();
}

// Close edit dialog
function closeDialog() {
    document.getElementById('edit-dialog').classList.remove('show');
    currentEditingSlot = null;
}

// Show add subject dialog
function showAddSubjectDialog() {
    document.getElementById('add-dialog').classList.add('show');
}

// Close add dialog
function closeAddDialog() {
    document.getElementById('add-dialog').classList.remove('show');
}

// Show bulk add dialog
function showBulkAddDialog() {
    closeAddDialog();
    document.getElementById('bulk-dialog').classList.add('show');
}

// Close bulk dialog
function closeBulkDialog() {
    document.getElementById('bulk-dialog').classList.remove('show');
    document.getElementById('bulk-subject-input').value = '';
    document.getElementById('bulk-teacher-input').value = '';
}

// Bulk add subject
function bulkAddSubject() {
    const subject = document.getElementById('bulk-subject-input').value.trim();
    const teacher = document.getElementById('bulk-teacher-input').value.trim();
    
    if (!subject) {
        showToast('Please enter a subject name');
        return;
    }
    
    // Add to all empty slots in current day
    timetableData[currentDay].forEach((slot, index) => {
        if (!slot.subject || slot.subject === 'Tap to add subject') {
            timetableData[currentDay][index] = {
                ...slot,
                subject,
                teacher,
                room: '',
                color: bulkSelectedColor
            };
        }
    });
    
    renderTimeSlots();
    closeBulkDialog();
    saveToLocalStorage();
    showToast('Subjects added to empty slots!');
}

// Show settings dialog
function showSettingsDialog() {
    document.getElementById('settings-dialog').classList.add('show');
}

// Close settings dialog
function closeSettingsDialog() {
    document.getElementById('settings-dialog').classList.remove('show');
}

// Show reset confirmation
function showResetConfirmation() {
    closeSettingsDialog();
    document.getElementById('reset-dialog').classList.add('show');
}

// Close reset dialog
function closeResetDialog() {
    document.getElementById('reset-dialog').classList.remove('show');
}

// Reset timetable
function resetTimetable() {
    timetableData = {
        'Monday': JSON.parse(JSON.stringify(defaultTimeSlots)),
        'Tuesday': JSON.parse(JSON.stringify(defaultTimeSlots)),
        'Wednesday': JSON.parse(JSON.stringify(defaultTimeSlots)),
        'Thursday': JSON.parse(JSON.stringify(defaultTimeSlots)),
        'Friday': JSON.parse(JSON.stringify(defaultTimeSlots))
    };
    
    renderTimeSlots();
    closeResetDialog();
    saveToLocalStorage();
    showToast('Timetable reset successfully!', 'success');
}

// Theme definitions
const themes = {
    default: { primary: '#667eea', secondary: '#764ba2' },
    ocean: { primary: '#4facfe', secondary: '#00f2fe' },
    sunset: { primary: '#f093fb', secondary: '#f5576c' },
    forest: { primary: '#a8edea', secondary: '#96fbc4' },
    golden: { primary: '#ffecd2', secondary: '#fcb69f' },
    dark: { primary: '#2c3e50', secondary: '#34495e' }
};

let selectedTheme = 'default';

// Show time settings dialog
function showTimeSettings() {
    document.getElementById('start-time-input').value = timeSettings.startTime;
    document.getElementById('end-time-input').value = timeSettings.endTime;
    document.getElementById('slot-duration-input').value = timeSettings.slotDuration;
    document.getElementById('time-settings-dialog').style.display = 'flex';
}

// Close time settings dialog
function closeTimeSettings() {
    document.getElementById('time-settings-dialog').style.display = 'none';
}

// Save time settings
function saveTimeSettings() {
    const startTime = document.getElementById('start-time-input').value;
    const endTime = document.getElementById('end-time-input').value;
    const slotDuration = parseInt(document.getElementById('slot-duration-input').value);
    
    if (!startTime || !endTime) {
        showToast('Please fill in all time fields', 'error');
        return;
    }
    
    if (startTime >= endTime) {
        showToast('End time must be after start time', 'error');
        return;
    }
    
    updateTimeSettings(startTime, endTime, slotDuration);
    closeTimeSettings();
}

// Show theme settings dialog
function showThemeSettings() {
    // Update selected theme in UI
    document.querySelectorAll('.theme-option').forEach(option => {
        option.classList.remove('selected');
    });
    document.querySelector(`[data-theme="${themeSettings.themeName}"]`).classList.add('selected');
    
    document.getElementById('theme-settings-dialog').style.display = 'flex';
}

// Close theme settings dialog
function closeThemeSettings() {
    document.getElementById('theme-settings-dialog').style.display = 'none';
}

// Select theme
function selectTheme(themeName) {
    selectedTheme = themeName;
    
    // Update UI selection
    document.querySelectorAll('.theme-option').forEach(option => {
        option.classList.remove('selected');
    });
    document.querySelector(`[data-theme="${themeName}"]`).classList.add('selected');
}

// Save theme settings
function saveThemeSettings() {
    const theme = themes[selectedTheme];
    updateThemeSettings(theme.primary, theme.secondary, selectedTheme);
    closeThemeSettings();
}

function showTitleSettings() {
    document.getElementById('title-input').value = timetableSettings.title;
    document.getElementById('title-settings-dialog').style.display = 'flex';
}

function closeTitleSettings() {
    document.getElementById('title-settings-dialog').style.display = 'none';
}

function saveTitleSettings() {
    const newTitle = document.getElementById('title-input').value.trim();
    if (newTitle) {
        timetableSettings.title = newTitle;
        document.getElementById('main-title').textContent = newTitle;
        document.title = newTitle;
        saveSettingsToLocalStorage();
        showToast('Title updated successfully!', 'success');
    } else {
        showToast('Please enter a valid title', 'error');
        return;
    }
    closeTitleSettings();
}

// Show coming soon message
function showComingSoon(feature) {
    closeSettingsDialog();
    showToast(`${feature} coming soon!`);
}

function downloadTimetable() {
    const downloadDialog = document.getElementById('downloadDialog');
    downloadDialog.style.display = 'flex';
}

function closeDownloadDialog() {
    const downloadDialog = document.getElementById('downloadDialog');
    downloadDialog.style.display = 'none';
}

function downloadAsJSON() {
    const data = {
        timetable: timetableData,
        exportDate: new Date().toISOString(),
        version: '1.0'
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timetable_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    closeDownloadDialog();
    showToast('Timetable downloaded as JSON!', 'success');
}

function downloadAsImage() {
    // Create a canvas to draw the timetable
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Set high-resolution canvas size (4x larger for better quality)
    const scale = 4;
    canvas.width = 1600 * scale;
    canvas.height = 1200 * scale;
    
    // Scale the context to ensure correct drawing operations
    ctx.scale(scale, scale);
    
    // Enable high-quality rendering
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.textRenderingOptimization = 'optimizeQuality';
    
    // Set background (use logical dimensions)
    const logicalWidth = 1600;
    const logicalHeight = 1200;
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(0, 0, logicalWidth, logicalHeight);
    
    // Draw title with higher quality fonts
    ctx.fillStyle = '#333';
    ctx.font = 'bold 48px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(timetableSettings.title, logicalWidth / 2, 80);
    
    // Draw days and time slots
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const startY = 140;
    const dayWidth = logicalWidth / days.length;
    const slotHeight = 85;
    
    days.forEach((day, dayIndex) => {
        const x = dayIndex * dayWidth;
        
        // Draw day header
        ctx.fillStyle = '#667eea';
        ctx.fillRect(x, startY, dayWidth, 60);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 28px "Segoe UI", Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(day.substring(0, 3).toUpperCase(), x + dayWidth / 2, startY + 40);
        
        // Draw time slots
        const dayData = timetableData[day];
        dayData.forEach((slot, slotIndex) => {
            const slotY = startY + 60 + (slotIndex * slotHeight);
            
            // Draw slot background with rounded corners effect
            ctx.fillStyle = slot.subject ? slot.color : '#dee2e6';
            ctx.fillRect(x + 4, slotY + 4, dayWidth - 8, slotHeight - 8);
            
            // Add subtle border for better definition
            ctx.strokeStyle = '#ccc';
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 4, slotY + 4, dayWidth - 8, slotHeight - 8);
            
            // Draw slot text with better typography
            ctx.fillStyle = slot.subject ? 'white' : '#666';
            ctx.font = '20px "Segoe UI", Arial, sans-serif';
            ctx.textAlign = 'center';
            
            // Time
            ctx.fillText(slot.time, x + dayWidth / 2, slotY + 28);
            
            // Subject
            if (slot.subject) {
                ctx.font = 'bold 22px "Segoe UI", Arial, sans-serif';
                ctx.fillText(slot.subject, x + dayWidth / 2, slotY + 52);
                
                // Teacher/Room
                if (slot.teacher || slot.room) {
                    ctx.font = '18px "Segoe UI", Arial, sans-serif';
                    const info = [slot.teacher, slot.room].filter(Boolean).join(' - ');
                    ctx.fillText(info, x + dayWidth / 2, slotY + 74);
                }
            }
        });
    });
    
    // Convert to blob and download with high-quality PNG encoding
    canvas.toBlob(function(blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `timetable-hd_${new Date().toISOString().split('T')[0]}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        // Clean up
        canvas.remove();
        
        closeDownloadDialog();
        showToast('Timetable downloaded as high-definition image!', 'success');
    }, 'image/png');
}

function downloadAsPDF() {
    // Create a simple HTML content for PDF
    const printWindow = window.open('', '_blank');
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    
    let htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>${timetableSettings.title}</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                h1 { text-align: center; color: #333; }
                .timetable { width: 100%; border-collapse: collapse; margin-top: 20px; }
                .timetable th, .timetable td { border: 1px solid #ddd; padding: 8px; text-align: center; }
                .timetable th { background-color: #667eea; color: white; }
                .subject { font-weight: bold; }
                .details { font-size: 0.9em; color: #666; }
                @media print { body { margin: 0; } }
            </style>
        </head>
        <body>
            <h1>${timetableSettings.title}</h1>
            <table class="timetable">
                <thead>
                    <tr>
                        <th>Time</th>
                        ${days.map(day => `<th>${day}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
    `;
    
    // Get all unique time slots
    const timeSlots = timetableData['Monday'].map(slot => slot.time);
    
    timeSlots.forEach(time => {
        htmlContent += `<tr><td><strong>${time}</strong></td>`;
        
        days.forEach(day => {
            const slot = timetableData[day].find(s => s.time === time);
            const subject = slot.subject || '-';
            const details = [slot.teacher, slot.room].filter(Boolean).join(' - ');
            
            htmlContent += `
                <td style="background-color: ${slot.color}; color: ${slot.subject ? 'white' : '#333'}">
                    <div class="subject">${subject}</div>
                    ${details ? `<div class="details">${details}</div>` : ''}
                </td>
            `;
        });
        
        htmlContent += '</tr>';
    });
    
    htmlContent += `
                </tbody>
            </table>
            <script>
                window.onload = function() {
                    window.print();
                    window.onafterprint = function() {
                        window.close();
                    };
                };
            </script>
        </body>
        </html>
    `;
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    closeDownloadDialog();
    showToast('Opening print dialog for PDF download!', 'success');
}

// Show toast notification
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    
    toastMessage.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Save to localStorage
function saveToLocalStorage() {
    localStorage.setItem('timetableData', JSON.stringify(timetableData));
}

// Load from localStorage
function loadFromLocalStorage() {
    const saved = localStorage.getItem('timetableData');
    if (saved) {
        try {
            timetableData = JSON.parse(saved);
            renderTimeSlots();
        } catch (e) {
            console.error('Error loading saved data:', e);
        }
    }
}

// Save settings to localStorage
function saveSettingsToLocalStorage() {
    localStorage.setItem('timeSettings', JSON.stringify(timeSettings));
    localStorage.setItem('themeSettings', JSON.stringify(themeSettings));
    localStorage.setItem('timetableSettings', JSON.stringify(timetableSettings));
}

// Load settings from localStorage
function loadSettingsFromLocalStorage() {
    const savedTimeSettings = localStorage.getItem('timeSettings');
    const savedThemeSettings = localStorage.getItem('themeSettings');
    const savedTimetableSettings = localStorage.getItem('timetableSettings');
    
    if (savedTimeSettings) {
        timeSettings = JSON.parse(savedTimeSettings);
    }
    
    if (savedThemeSettings) {
        themeSettings = JSON.parse(savedThemeSettings);
        applyTheme();
    }
    
    if (savedTimetableSettings) {
        timetableSettings = JSON.parse(savedTimetableSettings);
        document.getElementById('main-title').textContent = timetableSettings.title;
        document.title = timetableSettings.title;
    }
}

// Close dialogs when clicking outside
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('dialog-overlay')) {
        e.target.classList.remove('show');
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        // Close any open dialog
        document.querySelectorAll('.dialog-overlay.show').forEach(dialog => {
            dialog.classList.remove('show');
        });
    }
});

// Prevent form submission on Enter key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
        e.preventDefault();
        // If in edit dialog, save
        if (document.getElementById('edit-dialog').classList.contains('show')) {
            saveTimeSlot();
        }
        // If in bulk dialog, bulk add
        else if (document.getElementById('bulk-dialog').classList.contains('show')) {
            bulkAddSubject();
        }
    }
});

// Touch/swipe support for mobile
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', function(e) {
    touchStartX = e.changedTouches[0].screenX;
});

document.addEventListener('touchend', function(e) {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
});

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;
    
    if (Math.abs(diff) > swipeThreshold) {
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        const currentIndex = days.indexOf(currentDay);
        
        if (diff > 0 && currentIndex < days.length - 1) {
            // Swipe left - next day
            switchDay(days[currentIndex + 1]);
        } else if (diff < 0 && currentIndex > 0) {
            // Swipe right - previous day
            switchDay(days[currentIndex - 1]);
        }
    }
}
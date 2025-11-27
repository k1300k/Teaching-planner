// ====================================
// Application State
// ====================================
const state = {
    blocks: [],
    currentDuration: 1, // Default to 1 day (8 hours)
    selectedDays: [1],
    courseTitle: '',
    targetAudience: '',
    nextId: 1,
    nextId: 1,
    editingBlockId: null,
    editingModuleType: null // Track if we are editing a template
};

// ====================================
// Module Configuration & Scaling Rules
// ====================================
const moduleConfig = {
    intro: {
        label: '소개',
        icon: 'hand',
        baseDuration: 0.5,
        scalingRules: {
            0.5: { duration: 0.5, description: '과정 소개 및 강사 소개' },
            1: { duration: 0.5, description: '과정 소개 및 강사 소개' },
            2: { duration: 1.0, description: 'Ice Breaking 강화 및 과정 소개' },
            3: { duration: 1.0, description: 'Ice Breaking 강화 및 과정 소개' },
            4: { duration: 1.0, description: 'Ice Breaking 강화 및 과정 소개' },
            5: { duration: 1.0, description: 'Ice Breaking 강화 및 과정 소개' }
        }
    },
    common: {
        label: '공통',
        icon: 'clipboard-list',
        baseDuration: 0.5,
        scalingRules: {
            0.5: { duration: 0.5, description: '기본 오리엔테이션' },
            1: { duration: 0.5, description: '기본 오리엔테이션' },
            2: { duration: 0.5, description: '기본 오리엔테이션' },
            3: { duration: 0.5, description: '기본 오리엔테이션' },
            4: { duration: 0.5, description: '기본 오리엔테이션' },
            5: { duration: 0.5, description: '기본 오리엔테이션' }
        }
    },
    theory: {
        label: '이론',
        icon: 'book-open',
        baseDuration: 1.0,
        scalingRules: {
            0.5: { duration: 1.0, description: '핵심 이론' },
            1: { duration: 2.0, description: '심화 이론 블록 추가' },
            2: { duration: 4.0, description: '일자별 2H씩 분할 배치', splitDays: true },
            3: { duration: 6.0, description: '일자별 2H씩 분할 배치', splitDays: true },
            4: { duration: 8.0, description: '일자별 2H씩 분할 배치', splitDays: true },
            5: { duration: 10.0, description: '일자별 2H씩 분할 배치', splitDays: true }
        }
    },
    practice: {
        label: '실습',
        icon: 'code',
        baseDuration: 1.0,
        scalingRules: {
            0.5: { duration: 1.0, description: '기본 실습' },
            1: { duration: 3.0, description: '실습 시간 3배 확장' },
            2: { duration: 6.0, description: '오후 시간 전면 배치', splitDays: true },
            3: { duration: 9.0, description: '오후 시간 전면 배치', splitDays: true },
            4: { duration: 12.0, description: '오후 시간 전면 배치', splitDays: true },
            5: { duration: 15.0, description: '오후 시간 전면 배치', splitDays: true }
        }
    },
    discussion: {
        label: '토론',
        icon: 'message-circle',
        baseDuration: 0.5,
        scalingRules: {
            0.5: { duration: 0.5, description: '간단한 토론' },
            1: { duration: 1.0, description: '조별 발표 추가' },
            2: { duration: 2.0, description: '프로젝트형 토론' },
            3: { duration: 3.0, description: '프로젝트형 토론', splitDays: true },
            4: { duration: 4.0, description: '프로젝트형 토론', splitDays: true },
            5: { duration: 5.0, description: '프로젝트형 토론', splitDays: true }
        }
    },
    wrapup: {
        label: '마무리',
        icon: 'target',
        baseDuration: 0.5,
        scalingRules: {
            0.5: { duration: 0.5, description: '정리 및 Q&A' },
            1: { duration: 1.0, description: '회고 및 Q&A' },
            2: { duration: 1.5, description: '일자별 0.5H + 마지막 날 1H' },
            3: { duration: 2.0, description: '일자별 0.5H + 마지막 날 1H' },
            4: { duration: 2.5, description: '일자별 0.5H + 마지막 날 1H' },
            5: { duration: 3.0, description: '일자별 0.5H + 마지링 날 1H' }
        }
    }
};

// ====================================
// DOM Elements
// ====================================
const elements = {
    // Course inputs
    courseTitle: document.getElementById('courseTitle'),
    targetAudience: document.getElementById('targetAudience'),

    // Day selection
    dayCheckboxes: document.querySelectorAll('input[name="day"]'),
    expandBtn: document.getElementById('expandBtn'),

    // Actions
    importJsonBtn: document.getElementById('importJsonBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    exportExcelBtn: document.getElementById('exportExcelBtn'),
    clearBtn: document.getElementById('clearBtn'),
    jsonFileInput: document.getElementById('jsonFileInput'),

    // Stats
    moduleCount: document.getElementById('moduleCount'),
    totalHours: document.getElementById('totalHours'),

    // Canvas
    timelineContainer: document.getElementById('timelineContainer'),
    canvasTitle: document.getElementById('canvasTitle'),

    // Modal
    editModal: document.getElementById('editModal'),
    closeModal: document.getElementById('closeModal'),
    saveBlock: document.getElementById('saveBlock'),
    deleteBlock: document.getElementById('deleteBlock'),
    blockTitle: document.getElementById('blockTitle'),
    blockContent: document.getElementById('blockContent'),
    blockDuration: document.getElementById('blockDuration')
};

// ====================================
// Initialization
// ====================================
function init() {
    setupEventListeners();
    updateUI();
}

function setupEventListeners() {
    // Course input changes
    elements.courseTitle.addEventListener('input', (e) => {
        state.courseTitle = e.target.value;
    });

    elements.targetAudience.addEventListener('input', (e) => {
        state.targetAudience = e.target.value;
    });

    // Day expansion
    elements.expandBtn.addEventListener('click', handleDayExpansion);

    // Import/Export buttons
    elements.importJsonBtn.addEventListener('click', () => elements.jsonFileInput.click());
    elements.exportJsonBtn.addEventListener('click', exportToJSON);
    elements.exportExcelBtn.addEventListener('click', exportToExcel);
    elements.jsonFileInput.addEventListener('change', importFromJSON);

    // Clear button
    elements.clearBtn.addEventListener('click', clearSchedule);

    // Palette drag events and double-click to edit
    document.querySelectorAll('.palette-item').forEach(item => {
        item.addEventListener('dragstart', handlePaletteDragStart);
        item.addEventListener('dragend', handlePaletteDragEnd);

        // Double-click to edit palette item template
        item.addEventListener('dblclick', () => {
            const moduleType = item.dataset.type;
            openPaletteEditModal(moduleType);
        });
    });

    // Timeline drop events
    elements.timelineContainer.addEventListener('dragover', handleTimelineDragOver);
    elements.timelineContainer.addEventListener('drop', handleTimelineDrop);

    // Modal events
    elements.closeModal.addEventListener('click', closeEditModal);
    elements.saveBlock.addEventListener('click', saveBlockEdit);
    elements.deleteBlock.addEventListener('click', deleteBlockFromModal);

    // Close modal on outside click
    elements.editModal.addEventListener('click', (e) => {
        if (e.target === elements.editModal) {
            closeEditModal();
        }
    });
}

// ====================================
// Day Expansion with Checkboxes
// ====================================
function handleDayExpansion() {
    // Get checked days
    const checkedDays = Array.from(elements.dayCheckboxes)
        .filter(cb => cb.checked)
        .map(cb => parseFloat(cb.value));

    if (checkedDays.length === 0) {
        alert('날짜를 하나 이상 선택해주세요.');
        return;
    }

    // Get the highest selected day as target duration
    const targetDuration = Math.max(...checkedDays);

    if (targetDuration === state.currentDuration) {
        return; // Already at this duration
    }

    // Apply auto-scaling
    const scaledBlocks = autoScaleBlocks(state.blocks, targetDuration);
    state.blocks = scaledBlocks;
    state.currentDuration = targetDuration;
    state.selectedDays = checkedDays;

    updateUI();
}

function autoScaleBlocks(currentBlocks, targetDuration) {
    const scaledBlocks = [];

    currentBlocks.forEach(block => {
        const config = moduleConfig[block.type];
        const rule = config.scalingRules[targetDuration];

        if (rule.splitDays && targetDuration >= 2) {
            // Split across multiple days
            const daysCount = Math.floor(targetDuration);
            const durationPerDay = rule.duration / daysCount;

            for (let day = 1; day <= daysCount; day++) {
                scaledBlocks.push({
                    ...block,
                    id: state.nextId++,
                    duration: durationPerDay,
                    content: `${rule.description} (Day ${day})`,
                    day: day
                });
            }
        } else {
            // Single block with scaled duration
            scaledBlocks.push({
                ...block,
                id: state.nextId++,
                duration: rule.duration,
                content: rule.description,
                day: 1
            });
        }
    });

    return scaledBlocks;
}

// ====================================
// Drag & Drop from Palette
// ====================================
let draggedType = null;

function handlePaletteDragStart(e) {
    draggedType = e.currentTarget.dataset.type;
    e.currentTarget.style.opacity = '0.5';
}

function handlePaletteDragEnd(e) {
    e.currentTarget.style.opacity = '1';
}

function handleTimelineDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
}

function handleTimelineDrop(e) {
    e.preventDefault();

    if (!draggedType) return;

    const config = moduleConfig[draggedType];
    const rule = config.scalingRules[state.currentDuration];

    const newBlock = {
        id: state.nextId++,
        type: draggedType,
        duration: rule.duration,
        title: config.label,
        content: rule.description,
        day: 1
    };

    state.blocks.push(newBlock);
    draggedType = null;

    updateUI();
}

// ====================================
// Palette Template Editing
// ====================================
function openPaletteEditModal(moduleType) {
    const config = moduleConfig[moduleType];

    state.editingBlockId = null; // Indicate we're editing a template, not a block
    state.editingModuleType = moduleType; // Store which module type we're editing

    // Show template info in modal
    elements.blockTitle.value = config.label;
    elements.blockContent.value = `기본 시간: ${config.baseDuration}H\n\n확장 규칙:\n0.5일: ${config.scalingRules[0.5].duration}H - ${config.scalingRules[0.5].description}\n1일: ${config.scalingRules[1].duration}H - ${config.scalingRules[1].description}\n2일: ${config.scalingRules[2].duration}H - ${config.scalingRules[2].description}\n3일: ${config.scalingRules[3].duration}H - ${config.scalingRules[3].description}\n5일: ${config.scalingRules[5].duration}H - ${config.scalingRules[5].description}`;
    elements.blockDuration.value = config.baseDuration;

    // Update modal title
    const modalTitle = elements.editModal.querySelector('h3');
    if (modalTitle) {
        modalTitle.textContent = `모듈 템플릿 편집: ${config.label}`;
    }

    elements.editModal.classList.add('active');
}

// ====================================
// Palette Template Editing
// ====================================
function openPaletteEditModal(moduleType) {
    const config = moduleConfig[moduleType];

    state.editingBlockId = null; // Indicate we're editing a template, not a block
    state.editingModuleType = moduleType; // Store which module type we're editing

    // Show template info in modal
    elements.blockTitle.value = config.label;
    elements.blockContent.value = `기본 시간: ${config.baseDuration}H\n\n(참고: 이 내용은 템플릿 정보이며 수정해도 반영되지 않습니다. 라벨과 기본 시간만 수정 가능합니다.)`;
    elements.blockDuration.value = config.baseDuration;

    // Update modal title
    const modalTitle = elements.editModal.querySelector('h3');
    if (modalTitle) {
        modalTitle.textContent = `모듈 템플릿 편집: ${config.label}`;
    }

    elements.editModal.classList.add('active');
}

// ====================================
// Block Editing
// ====================================
function openEditModal(blockId) {
    const block = state.blocks.find(b => b.id === blockId);
    if (!block) return;

    state.editingBlockId = blockId;
    elements.blockTitle.value = block.title || moduleConfig[block.type].label;
    elements.blockContent.value = block.content || '';
    elements.blockDuration.value = block.duration;

    elements.editModal.classList.add('active');
}

function closeEditModal() {
    elements.editModal.classList.remove('active');
    state.editingBlockId = null;
    state.editingModuleType = null;

    // Reset modal title
    const modalTitle = elements.editModal.querySelector('h3');
    if (modalTitle) {
        modalTitle.textContent = '블록 편집';
    }
}

function saveBlockEdit() {
    if (state.editingBlockId) {
        // Editing an existing block
        const block = state.blocks.find(b => b.id === state.editingBlockId);
        if (!block) return;

        block.title = elements.blockTitle.value;
        block.content = elements.blockContent.value;
        block.duration = parseFloat(elements.blockDuration.value);
    } else if (state.editingModuleType) {
        // Editing a template
        const config = moduleConfig[state.editingModuleType];
        config.label = elements.blockTitle.value;
        config.baseDuration = parseFloat(elements.blockDuration.value);

        // Update the palette UI to reflect changes
        const paletteItem = document.querySelector(`.palette-item[data-type="${state.editingModuleType}"]`);
        if (paletteItem) {
            paletteItem.querySelector('.palette-label').textContent = config.label;
            paletteItem.querySelector('.palette-duration').textContent = `${config.baseDuration}H`;
        }
    }

    closeEditModal();
    updateUI();
}

function deleteBlockFromModal() {
    state.blocks = state.blocks.filter(b => b.id !== state.editingBlockId);
    closeEditModal();
    updateUI();
}

function deleteBlock(blockId) {
    state.blocks = state.blocks.filter(b => b.id !== blockId);
    updateUI();
}

// ====================================
// UI Rendering
// ====================================
function updateUI() {
    renderTimeline();
    updateStats();
    updateCanvasTitle();
    initializeIcons(); // Initialize Lucide icons after DOM update
}

// ====================================
// Lucide Icons Initialization
// ====================================
function initializeIcons() {
    if (typeof lucide !== 'undefined' && lucide.createIcons) {
        lucide.createIcons();
    }
}

function renderTimeline() {
    const container = elements.timelineContainer;

    if (state.blocks.length === 0) {
        container.innerHTML = `
            <div class="timeline-placeholder">
                <div class="placeholder-icon"><i data-lucide="calendar" style="width: 48px; height: 48px;"></i></div>
                <p>왼쪽 팔레트에서 모듈을 드래그하여<br>커리큘럼을 구성해보세요</p>
            </div>
        `;
        return;
    }

    // Group blocks by day for horizontal columns
    const dayGroups = groupBlocksByDay(state.blocks);
    const days = Object.keys(dayGroups).sort((a, b) => parseInt(a) - parseInt(b));

    // Create horizontal timeline with day columns
    let html = '<div class="timeline">';

    days.forEach(day => {
        const dayBlocks = dayGroups[day];
        const dayLabel = day === '1' ? 'Day 1' : `Day ${day}`;

        html += `
            <div class="day-column">
                <div class="day-header">${dayLabel}</div>
                <div class="day-blocks">
        `;

        dayBlocks.forEach(block => {
            const config = moduleConfig[block.type];
            html += `
                <div class="schedule-block ${block.type}" data-id="${block.id}">
                    <div class="block-header">
                        <div class="block-title-row">
                            <span class="block-icon"><i data-lucide="${config.icon}"></i></span>
                            <span class="block-title">${block.title || config.label}</span>
                        </div>
                        <span class="block-duration">${block.duration.toFixed(1)}H</span>
                    </div>
                    ${block.content ? `<div class="block-content">${block.content}</div>` : ''}
                </div>
            `;
        });

        html += `
                </div>
            </div>
        `;
    });

    html += '</div>';
    container.innerHTML = html;

    // Add double-click handlers
    document.querySelectorAll('.schedule-block').forEach(blockEl => {
        blockEl.addEventListener('dblclick', () => {
            const blockId = parseInt(blockEl.dataset.id);
            openEditModal(blockId);
        });
    });
}

function groupBlocksByDay(blocks) {
    const grouped = {};
    blocks.forEach(block => {
        const day = block.day || 1;
        if (!grouped[day]) {
            grouped[day] = [];
        }
        grouped[day].push(block);
    });
    return grouped;
}

function updateStats() {
    const total = state.blocks.reduce((sum, block) => sum + block.duration, 0);
    const count = state.blocks.length;
    elements.totalHours.textContent = total.toFixed(1);
    elements.moduleCount.textContent = count;
}

function updateCanvasTitle() {
    const hours = state.currentDuration * 8;
    const daysText = state.currentDuration >= 1
        ? `${state.currentDuration}일 (${hours}시간) 과정`
        : '0.5일 (4시간) 과정';
    elements.canvasTitle.textContent = `${daysText} - 타임라인`;
}

// ====================================
// Utility Functions
// ====================================
function clearSchedule() {
    if (state.blocks.length === 0) return;

    if (confirm('모든 블록을 삭제하시겠습니까?')) {
        state.blocks = [];
        updateUI();
    }
}

// ====================================
// Import/Export Functions
// ====================================
function exportToJSON() {
    if (state.blocks.length === 0) {
        alert('내보낼 스케줄이 없습니다.');
        return;
    }

    const exportData = {
        courseTitle: state.courseTitle,
        targetAudience: state.targetAudience,
        duration: state.currentDuration,
        blocks: state.blocks
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const filename = state.courseTitle || 'schedule';
    a.download = `${filename}_${state.currentDuration}days.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importFromJSON(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);

            // Restore state
            state.courseTitle = data.courseTitle || '';
            state.targetAudience = data.targetAudience || '';
            state.currentDuration = data.duration || 0.5;
            state.blocks = data.blocks || [];

            // Update UI inputs
            elements.courseTitle.value = state.courseTitle;
            elements.targetAudience.value = state.targetAudience;

            // Check appropriate day checkboxes
            elements.dayCheckboxes.forEach(cb => {
                cb.checked = parseFloat(cb.value) <= state.currentDuration;
            });

            // Find highest ID to continue from
            if (state.blocks.length > 0) {
                state.nextId = Math.max(...state.blocks.map(b => b.id)) + 1;
            }

            updateUI();
            alert('스케줄을 가져왔습니다.');
        } catch (error) {
            alert('파일을 읽는 중 오류가 발생했습니다: ' + error.message);
        }
    };
    reader.readAsText(file);

    // Reset file input
    event.target.value = '';
}

function exportToExcel() {
    if (state.blocks.length === 0) {
        alert('내보낼 스케줄이 없습니다.');
        return;
    }

    // Create CSV format (can be opened in Excel)
    const blocksByDay = groupBlocksByDay(state.blocks);

    let csv = '===== Elastic Edu-Planner 내보내기 =====\n';
    csv += `과정명:,${state.courseTitle || 'N/A'}\n`;
    csv += `대상자:,${state.targetAudience || 'N/A'}\n`;
    csv += `과정 기간:,${state.currentDuration}일\n`;
    csv += `총 시간:,${state.blocks.reduce((sum, b) => sum + b.duration, 0)}H\n`;
    csv += `모듈 수:,${state.blocks.length}개\n\n`;

    csv += 'Day,모듈 타입,제목,시간(H),내용\n';

    Object.keys(blocksByDay).sort().forEach(day => {
        blocksByDay[day].forEach(block => {
            const config = moduleConfig[block.type];
            const title = (block.title || config.label).replace(/,/g, ';');
            const content = (block.content || '').replace(/,/g, ';').replace(/\n/g, ' ');
            csv += `${day},${config.label},${title},${block.duration},${content}\n`;
        });
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const filename = state.courseTitle || 'schedule';
    a.download = `${filename}_${state.currentDuration}days.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

// ====================================
// Start Application
// ====================================
init();

// Make openEditModal available globally for inline event handlers
window.openEditModal = openEditModal;

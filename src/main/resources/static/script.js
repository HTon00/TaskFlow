const API_URL = "/taskflow/request";
let root = document.getElementById("root");
let selectParent = document.getElementById("addChildParent");
let activeTooltip = null;
let currentEditElement = null;
let nodes = null; // ツリー構造のルートノード
let nodeMap = {}; // IDからノードへのマッピング
let currentParentNode = null; // 子ノードを追加するときの親ノード
let nextNodeId = 0; // 新規ノードID生成用

init();

async function init() {
    console.log("init");
    const data = await sendPostMessage(JSON.stringify({ class: "RootGetRequest", content: "" }));

    rootUpdate(data);
        
    // サイドバーメニューの開閉

        var sidebar = document.querySelector('.sidebar');
        var openSidebarBtn = document.getElementById('openSidebarBtn');

        openSidebarBtn.onclick = function() {
            if (sidebar.style.left === '0px') {
                sidebar.style.left = '-250px'; // サイドバーを閉じる
                openSidebarBtn.classList.remove('close'); // ハンバーガーメニューのスタイルを元に戻す
            } else {
                sidebar.style.left = '0'; // サイドバーを開く
                openSidebarBtn.classList.add('close'); // ハンバーガーメニューを「×」ボタンに変更
            }
        };

    document.getElementById('addChildDatetype').addEventListener('change', e => {
        const selectElement = e.target;
        if(selectElement.value === "asap") {
            document.getElementById('addChildStartDate').disabled = true;
            document.getElementById('addChildEndDate').disabled = true;
        } else {
            document.getElementById('addChildStartDate').disabled = false;
            document.getElementById('addChildEndDate').disabled = false;
        }
    });
    document.getElementById('editDatetype').addEventListener('change', e => {
        const selectElement = e.target;
        if(selectElement.value === "asap") {
            document.getElementById('editStartDate').disabled = true;
            document.getElementById('editEndDate').disabled = true;
        } else {
            document.getElementById('editStartDate').disabled = false;
            document.getElementById('editEndDate').disabled = false;
        }
    });
}

function buildNodeMap(data) {
    if (!data) return;
    
    nodeMap[data.id] = data;
    
    if (data.childs && Array.isArray(data.childs)) {
        data.childs.forEach(child => buildNodeMap(child));
    }
}

function setupClickHandlers() {
    const titles = document.querySelectorAll('.title');
    titles.forEach(title => {
        title.addEventListener('click', (e) => {
            e.stopPropagation();
            openEditDialog(title);
        });
    });
}

function setupDatePicker(id) {
    // Air Datepickerを初期化
    new AirDatepicker(id, {
        inline: false,
        timepicker: true,
        minuteStep: 5,
        dateFormat: 'yyyy/MM/dd',
        timeFormat: 'HH:mm',
        locale: {
            days: ['日', '月', '火', '水', '木', '金', '土'],
            daysShort: ['日', '月', '火', '水', '木', '金', '土'],
            daysMin: ['日', '月', '火', '水', '木', '金', '土'],
            months: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
            monthsShort: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
            today: '今日',
            clear: 'クリア',
            done: '完了'
        }
    });
}

function setupDialogHandlers() {
    const modal = document.getElementById('editDialog');
    const closeBtn = document.querySelector('.close');
    const cancelBtn = document.getElementById('cancelBtn');
    const saveBtn = document.getElementById('saveBtn');
    const addChildBtn = document.getElementById('addChildBtn');
    const deleteBtn = document.getElementById('deleteBtn');
    
    setupDatePicker('#editStartDate');
    setupDatePicker('#editEndDate');
    setupDatePicker('#addChildStartDate');
    setupDatePicker('#addChildEndDate');
    
    closeBtn.addEventListener('click', closeEditDialog);
    cancelBtn.addEventListener('click', closeEditDialog);
    saveBtn.addEventListener('click', saveEdit);
    addChildBtn.addEventListener('click', openAddChildDialog);
    if (deleteBtn) deleteBtn.addEventListener('click', deleteNode);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeEditDialog();
        }
    });
    
    // 子ノード追加ダイアログのイベントハンドラ
    const addChildModal = document.getElementById('addChildDialog');
    const closeAddChildBtn = addChildModal.querySelector('.close');
    const cancelAddChildBtn = document.getElementById('cancelAddChildBtn');
    const confirmAddChildBtn = document.getElementById('confirmAddChildBtn');
    
    closeAddChildBtn.addEventListener('click', closeAddChildDialog);
    cancelAddChildBtn.addEventListener('click', closeAddChildDialog);
    confirmAddChildBtn.addEventListener('click', confirmAddChild);
    
    addChildModal.addEventListener('click', (e) => {
        if (e.target === addChildModal) {
            closeAddChildDialog();
        }
    });
}

function openEditDialog(titleElement) {
    const modal = document.getElementById('editDialog');
    const editTitle = document.getElementById('editTitle');
    const editExplanation = document.getElementById('editExplanation');
    const editStartDate = document.getElementById('editStartDate');
    const editEndDate = document.getElementById('editEndDate');
    const editDatetype = document.getElementById('editDatetype');
    const editFinished = document.getElementById('editFinished');
    const editPlanning = document.getElementById('editPlanning');
    const addChildBtn = document.getElementById('addChildBtn');
    
    // nodeMapからノード情報を取得
    const nodeId = titleElement.id;
    const nodeData = nodeMap[nodeId] || {};
    
    // 親ノードの要素を取得
    const parentElement = titleElement.closest('.titleNode, .taskNode');
    
    currentEditElement = titleElement;
    editTitle.value = nodeData.title || '';
    editExplanation.value = nodeData.explanation || '';
    editStartDate.value = nodeData.startDate || '';
    editEndDate.value = nodeData.endDate || '';
    editDatetype.value = nodeData.datetype || 'deadline';
    editFinished.checked = nodeData.finished;
    editPlanning.checked = nodeData.planning;
    
    // TaskNodeの場合は「追加」ボタンをグレーアウト
    if (parentElement && parentElement.classList.contains('taskNode')) {
        addChildBtn.disabled = true;
        addChildBtn.style.opacity = '0.5';
        addChildBtn.style.cursor = 'not-allowed';
    } else {
        addChildBtn.disabled = false;
        addChildBtn.style.opacity = '1';
        addChildBtn.style.cursor = 'pointer';
    }
    
    modal.classList.add('show');
    editTitle.focus();
}

function closeEditDialog() {
    const modal = document.getElementById('editDialog');
    modal.classList.remove('show');
    currentEditElement = null;
}

// ルートツリーを更新してUIを再構築するヘルパ
function rootUpdate(newTree) {
    if (!newTree) return;
    // nodesを更新
    nodes = newTree;
    // nodeMapを再構築
    nodeMap = {};
    buildNodeMap(nodes);
    // UIを再描画
    root.innerHTML = buildNode(nodes);
    selectParent.innerHTML = buildParent(nodes);

   // ツールチップ表示イベントリスナーを追加
    setupTooltips();
    // クリックイベントリスナーを追加
    setupClickHandlers();
    // ダイアログのイベントリスナーを追加
    setupDialogHandlers();
}

// ノード削除処理
async function deleteNode() {
    if (!currentEditElement) return;
    const nodeId = currentEditElement.id;
    if (!confirm('ノードを削除します。よろしいですか？')) return;

    data = await sendPostMessage(JSON.stringify({ class: 'NodeDeleteRequest', content: JSON.stringify({ id: nodeId }) }),
        () => {
            alert('削除に失敗しました');
        });

    if (data) {
        rootUpdate(data);
        closeEditDialog();
        return;
    }
}

function openAddChildDialog() {
    const modal = document.getElementById('addChildDialog');
    
    // 親ノードの要素を取得
    const parentElement = currentEditElement.closest('.titleNode, .taskNode');
    
    // TaskNodeの場合は追加不可
    if (parentElement && parentElement.classList.contains('taskNode')) {
        alert('TaskNodeには子ノードを追加することはできません');
        closeEditDialog();
        return;
    }
    
    // 子ノードを追加する親ノードを設定
    currentParentNode = nodeMap[currentEditElement.id];
    selectParent.value = currentParentNode.id;
    
    // フォームをリセット
    document.getElementById('addChildTitle').value = '';
    document.getElementById('addChildExplanation').value = '';
    document.getElementById('addChildStartDate').value = '';
    document.getElementById('addChildEndDate').value = '';
    document.getElementById('addChildDatetype').value = 'deadline';
    document.getElementById('addChildFinished').checked = false;
    document.getElementById('addChildPlanning').checked = false;
    document.getElementById('addChildIsTaskNode').checked = false;
    
    modal.classList.add('show');
    document.getElementById('addChildTitle').focus();
}

function closeAddChildDialog() {
    const modal = document.getElementById('addChildDialog');
    modal.classList.remove('show');
    currentParentNode = null;
}

function confirmAddChild() {
    const title = document.getElementById('addChildTitle').value.trim();
    if (!title) {
        alert('タイトルを入力してください');
        return;
    }
    currentParentNode = nodeMap[selectParent.value];
    
    // サーバに送信するノードデータ
    const isTaskNode = document.getElementById('addChildIsTaskNode').checked;
    const newNodeData = {
        title: title,
        id: currentParentNode.id,
        explanation: document.getElementById('addChildExplanation').value.trim(),
        startDate: document.getElementById('addChildStartDate').value,
        endDate: document.getElementById('addChildEndDate').value,
        datetype: document.getElementById('addChildDatetype').value,
        finished: document.getElementById('addChildFinished').checked,
        planning: document.getElementById('addChildPlanning').checked,
        leaf: isTaskNode
    };
    
    // サーバに送信してから更新（親ノードIDを渡す）
    sendAddChildToServer(newNodeData);
    
    // ダイアログを閉じる
    closeAddChildDialog();
    closeEditDialog();
}

function searchNode(target, search) {
    if(target.id == search.id) {
        return target;
    }
    search.forEach(t=>searchNode(target, t));
}

async function sendAddChildToServer(newNodeData) {
    const serverNode = await sendPostMessage(JSON.stringify({ 
                class: "NodeAddRequest",
                content: JSON.stringify(newNodeData)
            }), () => alert('子ノードの追加に失敗しました'));
    if(searchNode != null){
        console.log("子ノード追加成功:", serverNode);
        rootUpdate(serverNode);
    }
}

function saveEdit() {
    if (!currentEditElement) return;
    
    const editTitle = document.getElementById('editTitle');
    const editExplanation = document.getElementById('editExplanation');
    const editStartDate = document.getElementById('editStartDate');
    const editEndDate = document.getElementById('editEndDate');
    const editDatetype = document.getElementById('editDatetype');
    const editFinished = document.getElementById('editFinished');
    const editPlanning = document.getElementById('editPlanning');
    
    const newTitle = editTitle.value.trim();
    
    if (newTitle) {
        // .titleのテキストを更新
        for (let node of currentEditElement.childNodes) {
            if (node.nodeType === Node.TEXT_NODE) {
                node.textContent = newTitle;
                break;
            }
        }
        
        // ツールチップのテキストも更新
        const tooltip = currentEditElement.querySelector('.tooltip');
        if (tooltip) {
            tooltip.textContent = newTitle;
        }
        
        // ノードのdivにステータスクラスを付加
        const parentDiv = currentEditElement.closest('.titleNode, .taskNode');
        if (parentDiv) {
            parentDiv.classList.remove('finished', 'planning');
            
            // ステータスに応じてクラスを付加
            if (editFinished.checked) {
                parentDiv.classList.add('finished');
            } else if (editPlanning.checked) {
                parentDiv.classList.add('planning');
            }
        }
        
        // .titleのIDとNodeデータを取得してnodeMapを更新
        const titleId = currentEditElement.id;
        const nodeData = {
            id: titleId,
            title: newTitle,
            explanation: editExplanation.value.trim(),
            startDate: editStartDate.value,
            endDate: editEndDate.value,
            datetype: editDatetype.value,
            finished: editFinished.checked,
            planning: editPlanning.checked,
        };
        
        // nodeMapを更新
        nodeMap[titleId] = nodeData;
        
        sendUpdateToServer(nodeData);
    }
    
    closeEditDialog();
}

async function sendPostMessage(messageBody, errorHandler=()=>{}) {
    try{
        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: messageBody
        });
        if (response.ok) {
            const data = await response.json();
            console.log("サーバレスポンス:", data);
            return data;
        } else {
            errorHandler();
            console.error("サーバエラー:", response.status);
        }
    } catch (ex) {
        console.error("送信エラー:", ex);
    }
    return null;
}

async function sendUpdateToServer(nodeData) {
    const data = sendPostMessage(JSON.stringify({ 
                class: "NodeEditRequest", 
                content: JSON.stringify(nodeData)
            }));
    if(data != null) {

    }
}

function updateTooltipPosition(event, tooltip) {
    const x = event.clientX + 15;
    const y = event.clientY - tooltip.offsetHeight / 2;

    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
}

function toggleChildren(node) {
    if(node.classList.contains('inactive')) {
        node.classList.remove('inactive');
        node.classList.add('active');
        for (let child of node.children) {
            if (child.classList.contains('childNode')) {
                child.style.display = 'flex';
            }
        }
    } else {
        for (let child of node.children) {
            if (child.classList.contains('childNode')) {
                child.style.display = 'none';
            }
        }
        node.classList.add('inactive');
        node.classList.remove('active');
    }

}

function buildChildNode(data) {
    let content = "";
    
    // ステータスに応じてクラスを付加
    let statusClass = '';
    if (data.finished) {
        statusClass = 'finished';
    } else if (data.planning) {
        statusClass = 'planning';
    }
    
    // 日付・ステータス情報を生成
    let metaInfo = '';
    if (data.startDate || data.endDate || data.finished || data.planning) {
        let metaItems = [];
        if (data.startDate) {
            metaItems.push(`開始: ${data.startDate}`);
        }
        if (data.endDate) {
            metaItems.push(`終了: ${data.endDate}`);
        }
        if (data.finished) {
            metaItems.push('✓ 完了');
        }
        if (data.planning) {
            metaItems.push('● 計画中');
        }
        if (metaItems.length > 0) {
            metaInfo = `<div class="node-meta">${metaItems.join(' | ')}</div>`;
        }
    }

    if(data.leaf == false) {
        content += `        
            <div class="titleNode childNode ${statusClass}">
                <div class="arrowdiv">
                    <span class="line"></span>
                    <span class="left arrow"></span>
                    <span class="right arrow"></span>
                    <div class="folding"></div>
                </div>
                <div class="details">
                    <div class="title" id="${data.id}">${data.title}<span class="tooltip">${data.title}</span></div>
                    ${metaInfo}
                </div>
            `;
        data.childs.forEach(t => content += buildChildNode(t));
        content += `        
            </div>
            `;
        return content;
    } else {
        console.log(data.title)
        return `                 
            <div class="taskNode childNode ${statusClass}">
                <div class="arrowdiv">
                    <span class="line"></span>
                    <span class="left arrow"></span>
                    <span class="right arrow"></span>
                    <div class="folding"></div>
                </div>
                <div class="details">
                    <div class="title" id="${data.id}">
                        ${data.title}
                        <span class="tooltip">${data.title}</span>
                    </div>
                    ${metaInfo}
                </div>
            </div>  
        `;
    }
}

function setupTooltips() {
    const titles = document.querySelectorAll('.title');
    
    titles.forEach(title => {
        const tooltip = title.querySelector('.tooltip');
        if (tooltip) {
            title.addEventListener('mouseenter', (e) => {
                // ノード情報をnodeMapから取得
                const nodeId = title.id;
                const nodeData = nodeMap[nodeId] || {};
                
                // ツールチップに詳細情報を表示
                let tooltipContent = nodeData.title || '';
                if (nodeData.startDate || nodeData.endDate) {
                    const dateTypeLabel = nodeData.datetype === 'deadline' ? '締切日' : '予定日時';
                    tooltipContent += `\n\n${dateTypeLabel}:`;
                    if (nodeData.startDate) {
                        tooltipContent += `\n開始: ${nodeData.startDate}`;
                    }
                    if (nodeData.endDate) {
                        tooltipContent += `\n終了: ${nodeData.endDate}`;
                    }
                }
                if (nodeData.explanation) {
                    tooltipContent += `\n\n説明:\n${nodeData.explanation}`;
                }
                tooltip.textContent = tooltipContent;
                
                activeTooltip = tooltip;
                updateTooltipPosition(e, tooltip);
                tooltip.style.visibility = 'visible';
                tooltip.style.opacity = '1';
            });
            
            title.addEventListener('mouseleave', () => {
                tooltip.style.visibility = 'hidden';
                tooltip.style.opacity = '0';
                activeTooltip = null;
            });
        }
    });

    const arrows = document.querySelectorAll('.folding');
    arrows.forEach(arrow => {
        arrow.addEventListener('click', (e) => {
            console.log("クリックされたよ");
            toggleChildren(arrow.parentElement.parentElement);
            e.preventDefault();
        })
    });
    
    document.addEventListener('mousemove', (e) => {
        if (activeTooltip) {
            updateTooltipPosition(e, activeTooltip);
        }
    });
}

function buildNode(data) {
    let content = "";
    console.log(data)
    data.childs.forEach(t => content += buildChildNode(t));

    return content;
}

function buildParent(data) {
    let content = "";
    console.log(data)
    if(data == nodes){
        content += `<option value="${data.id}">Root</option>`;
        data.childs.forEach(t => content += buildParent(t));
    } else if(data.leaf == false) {
        content += `<option value="${data.id}">${data.title}</option>`;
        data.childs.forEach(t => content += buildParent(t));
    }
    return content;
}

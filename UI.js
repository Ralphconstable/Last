function createEl(el,clss){
    el=document.createElement(el)
    el.className=clss  
    return el
}
//---------------------------
class ModalTabs {
    constructor(id){
        this.panels=[]
       this.main= createEl('div',"w3-modal")
       this.main.style.maxHeight="100vh"
       this.main.id= id
       this.div =createEl('div', "w3-modal-content w3-card-4 w3-animate-zoom")
       this.main.appendChild(this.div)
    
       var header=createEl('header',"w3-container w3-blue")
      this.div.appendChild(header)
       var span=createEl("span","w3-button w3-blue w3-xlarge w3-display-topright")
       span.innerHTML="&times"
      span.setAttribute("onclick","document.getElementById('mytab').style.display='none'")
       header.appendChild(span)
        var buttons=["Uniforms","Attributes"]
        this.div.appendChild(this.createTabs(buttons))
          
          for(var i=0;i<buttons.length;i++){
            this.div.appendChild(this.createPanel(buttons[i]))
         }
        }
 
getPanel(x){
    return this.panels[x]
 }
 createTabs(buttons){
     var tabbar=createEl('div', "w3-bar w3-border-bottom")
    for(var i=0;i<buttons.length;i++){
         var button=createEl('button',"tablink w3-bar-item w3-button" )
         button.setAttribute('onclick',"openTab(event,"+buttons[i]+")")
         button.innerHTML=buttons[i]
         button.id=buttons[i]
         button.addEventListener('click',this.openTab.bind(this),false)
          tabbar.appendChild(button)
         
       }
       
       return tabbar
     }
     
     createPanel(button){
         var panelDiv=createEl("div","w3-container panel")
         panelDiv.style.width="100%"
         panelDiv.id=button+"p"
         panelDiv.style.display='none'
          this.panels.push(panelDiv)
           return panelDiv
      }
      
 openTab(){
         var x=document.getElementsByClassName('panel')
            for(var i=0;i<x.length;i++){
              x[i].style.display='none'
           } 
       var c=event.target.id
       try{
       document.getElementById(c+"p").style.display='block'
    }catch(e){}
    }
    
    static show(){
    
    }
     
      static hide(){
    
     }
} 
//-----------------------------
  class EditableTable {
    constructor(mount,options) {
       this.main =this.createTable(mount)
      this.tableId = options.tableId || 'grid';
      this.headerRowId = options.headerRowId || 'headerRow';
      this.rowCountId = options.rowCountId || 'rowCount';
      this.cols = options.cols || 3
      this.initialRows = options.initialRows || 3;
      this.headerTitles = options.headerTitles || ['Header 1', 'Header 2', 'Header 3'];
      this.theadTr = document.getElementById(this.headerRowId);
       this.tbody = document.querySelector('#' + this.tableId + ' tbody');
      this.rowCountEl = document.getElementById(this.rowCountId);
      this.bodyCells = [];
      this.headerCells = [];

      // Bind methods so 'this' stays correct
      this.handleAddRowClick = this.handleAddRowClick.bind(this);
      this.handleClearClick = this.handleClearClick.bind(this);
      this.deleteLastRow = this.deleteLastRow.bind(this);
      this.onBodyKey = this.onBodyKey.bind(this);
      this.onHeaderKey = this.onHeaderKey.bind(this)
    }
    createToolBar(){
        var tbdiv = createEl("div","toolbar")
        var button=createEl("button","btn btn-primary");button.id="addBtn";button.innerHTML= "+Add Row"
        var button=createEl("button","btn");button.id ="delLastBtn";button.innerHTML="− Delete Last Row"
        var button = createEl("div","btn" );button.id="clearBtn";button.innerHTML="Clear Table";
      }
    createTable(m){
        
       var div=createEl("div","wrap")
    //   m.appendChild(div)
       var table=createEl("table","")
       table.id="grid"
       div.appendChild(table)
        var thead=createEl("thead",'')
        table.appendChild(thead)
         var tr= createEl("tr",'');tr.id="headerRow"
         thead.appendChild(tr)
         var tbody=createEl("tbody",'')
        table.appendChild(tbody)
         table.style.width="100%"
   return table
    }
    
    makeEditableDiv(initialText, isHeader) {
      const div = document.createElement('div');
      div.contentEditable = true;
      div.textContent = initialText || '';
      div.spellcheck = false;
      div.addEventListener('keydown', isHeader ? this.onHeaderKey : this.onBodyKey);
      return div;
    }

    buildHeader() {
      this.theadTr.innerHTML = "";
      this.headerCells = [];
      for (let c = 0; c < this.cols; c++) {
        const th = document.createElement('th');
        const div = this.makeEditableDiv(this.headerTitles[c], true);
        this.headerCells.push(div);
        th.appendChild(div);
        this.theadTr.appendChild(th);
      }
      const thAction = document.createElement('th');
      thAction.className = 'row-actions';
      this.theadTr.appendChild(thAction);
    }

    createRow() {
      const tr = document.createElement('tr');
      for (let c = 0; c < this.cols; c++) {
        const td = document.createElement('td');
        const div = this.makeEditableDiv('', false);
        td.appendChild(div);
        tr.appendChild(td);
        this.bodyCells.push(div);
      }
      const tdAct = document.createElement('td');
      tdAct.className = 'row-actions';
      const btn = document.createElement('button');
      btn.className = 'del-row-btn';
      btn.title = 'Delete this row';
      btn.textContent = '×';
      btn.addEventListener('click', function handleDeleteRowClick() {
        // 'this' is the table instance via closure
        table.deleteRow(tr);
      });
      // Keep reference to table for the closure above
      const table = this;
      tdAct.appendChild(btn);
      tr.appendChild(tdAct);
      this.tbody.appendChild(tr);
      return tr;
    }

    addRow(focusFirst) {
      if (focusFirst === undefined) { focusFirst = false; }
      const tr = this.createRow();
      this.updateUI();
      if (focusFirst) {
        const firstDiv = tr.querySelector('td > div');
        if (firstDiv) { firstDiv.focus(); }
      }
      return tr;
    }

    deleteRow(tr) {
      if (this.tbody.rows.length <= 1) {
        alert('At least one row must remain.');
        return;
      }
      const divsInRow = Array.from(tr.querySelectorAll('td > div'));
      this.bodyCells = this.bodyCells.filter(function filterKeep(cell) {
        return divsInRow.indexOf(cell) === -1;
      });
      tr.remove();
      this.updateUI();
    }

    deleteLastRow() {
      if (this.tbody.rows.length <= 1) { return; }
      const lastTr = this.tbody.rows[this.tbody.rows.length - 1];
      this.deleteRow(lastTr);
    }

    updateUI() {
      const count = this.tbody.rows.length;
    //  this.rowCountEl.textContent = count + ' row' + (count !== 1 ? 's' : '');
    //  document.getElementById('delLastBtn').disabled = count <= 1;
    }

    onBodyKey(e) {
      const idx = this.bodyCells.indexOf(e.currentTarget);
      if (idx === -1) { return; }
      if (e.key === 'Tab') {
        e.preventDefault();
        let nextIdx = e.shiftKey ? idx - 1 : idx + 1;
        if (nextIdx >= this.bodyCells.length) {
          this.addRow(false);
          nextIdx = this.bodyCells.length - this.cols;
        } else if (nextIdx < 0) {
          nextIdx = this.bodyCells.length - 1;
        }
        this.bodyCells[nextIdx].focus();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        let nextIdx = idx + 1;
        if (nextIdx >= this.bodyCells.length) {
          this.addRow(false);
          nextIdx = this.bodyCells.length - this.cols;
        }
        this.bodyCells[nextIdx].focus();
      }
    }

    onHeaderKey(e) {
      const idx = this.headerCells.indexOf(e.currentTarget);
      if (e.key === 'Tab') {
        e.preventDefault();
        let next;
        if (e.shiftKey) {
          if (idx === 0) { this.bodyCells[this.bodyCells.length - 1].focus(); return; }
          next = this.headerCells[idx - 1];
        } else {
          if (idx === this.headerCells.length - 1) { this.bodyCells[0].focus(); return; }
          next = this.headerCells[idx + 1];
        }
        if (next) { next.focus(); }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (idx < this.headerCells.length - 1) { this.headerCells[idx + 1].focus(); }
        else if (this.bodyCells[0]) { this.bodyCells[0].focus(); }
      }
    }

    handleAddRowClick() {
      this.addRow(true);
    }

    handleClearClick() {
      if (!confirm('Clear all data cells? Header stays.')) { return; }
      for (let i = 0; i < this.bodyCells.length; i++) {
        this.bodyCells[i].textContent = '';
      }
      if (this.bodyCells[0]) { this.bodyCells[0].focus(); }
    }

    getData() {
      const headers = this.headerCells.map(function getText(div) { return div.textContent; });
      const rows = [];
      for (let r = 0; r < this.tbody.rows.length; r++) {
        const cells = this.tbody.rows[r].querySelectorAll('td > div');
        const row = [];
        for (let c = 0; c < cells.length; c++) { row.push(cells[c].textContent); }
        rows.push(row);
      }
      return { headers: headers, rows: rows };
    }

    init() {
      this.buildHeader();
      for (let i = 0; i < this.initialRows; i++) { this.createRow(); }
      this.updateUI();
    //  document.getElementById('addBtn').addEventListener('click', this.handleAddRowClick);
     // document.getElementById('delLastBtn').addEventListener('click', this.deleteLastRow);
   //   document.getElementById('clearBtn').addEventListener('click', this.handleClearClick);
    }
  }

class ItemBlock{
     constructor(title){
         this.div=createEl('div',"w3-container w3-border")
         var span =createEl('span',"w3-xxlarge ")
         span.innerHTML='<i class="fa fa-plus-circle"></i>'
         this.div.appendChild(span)
         document.getElementById('glDiv').appendChild(this.div)
         var diBlock = document.createElement('div')
         diBlock.style.overflow='scroll'
         diBlock.style.width="100%"
         diBlock.style.height="50vh"
         this.div.appendChild(diBlock)
          document.getElementById('glDiv').appendChild(diBlock)
      }
      addItem(obj){
       }
}

class CardImage{
    constructor(){
        this.div=createEl('div',"w3-card")
 /* <img src="img_avatar.png" alt="Person" style="width:100%">
  <div class="w3-container">
    <h3>Simon</h3>
    <p>The boss of all bosses</p>
  </div>
</div>*/
}
}


class Window{
    constructor(title){
        this.appWindow=document.createElement('div')
        this.appWindow.id="appWindow"
        this.titleBar=document.createElement('div')
        this.titleBar.id="titleBar"
        this.titleBar.innerHTML=title
       this.windowContent=document.createElement('div')
       this.windowContent.id="windowContent"
       this.windowContent.innerHTML="Drag the dark title bar"
       this.appWindow.appendChild(this.titleBar)
       this.appWindow.appendChild(this.windowContent)
       this.startX = 0;
       this.startY = 0;
       this.currentX = 0;
       this.currentY = 0;
    // Listen for touch events ONLY on the title bar
      this.titleBar.addEventListener("touchstart", this.touchStart.bind(this),false)
      this.titleBar.addEventListener("touchmove",this.touchMove.bind(this),false)


}

touchStart(e){
      const touch = e.touches[0];
      this.startX = touch.clientX - this.currentX;
      this.startY = touch.clientY - this.currentY;
    };

touchMove(e){
      const touch = e.touches[0];
      this.currentX = touch.clientX - this.startX;
      this.currentY = touch.clientY - this.startY;

      // Move the entire parent window
      this.appWindow.style.left = this.currentX + "px";
      this.appWindow.style.top = this.currentY + "px";
    };
 }
 
 //Sections
 class Section {
     constructor(p,t){
         this.div=createEl('div',"section-header")
         var span = createEl('span',"plus-icon")
         span.innerHTML='+'
         this.div.appendChild(span)
         var span2 =createEl('span',"header-text")
         span2.innerHTML=t
         this.div.appendChild(span2)
         var span3=createEl('div', "header-leg")
         this.div.appendChild(span3)
         p.appendChild(this.div)
         var content= createEl('div',"windowContent")
         content.id='windowContent'
         content.innerHTML='thus is a test'
         p.appendChild(content)
      }
}
         
  

 

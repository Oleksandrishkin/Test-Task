console.log('Hello!');

const form = document.querySelector('.form');
const input = document.querySelector('.input');
const container = document.querySelector('.textContainer');
const frame = document.querySelector('.selection-frame');

let chars = [];
let dragging = false;
let drawing = false;

let startFrame = { x: 0, y: 0 };
let startDrag = { x: 0, y: 0 };
let selectedBeforeDrag = [];


function render() {

  container.querySelectorAll('.char').forEach(el => el.remove());

  let x = 20;
  let y = 20;

  chars.forEach((ch, i) => {
    const span = document.createElement('span');
    span.className = 'char'; 
    span.textContent = ch;
    span.dataset.index = i;
    
    span.style.left = x + 'px';
    span.style.top = y + 'px';

    x += 35;


    if (x > container.offsetWidth - 40) {
      x = 20;
      y += 50;
    }
    container.appendChild(span);
  });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  chars = (input.value || '').split('');
  console.log('чар оновлення:', chars); 
  render();
});


function clearSelected() {
  container.querySelectorAll('.char.selected').forEach(el => el.classList.remove('selected'));
}

container.addEventListener('mousedown', (e) => {
  const charEl = e.target.closest('.char');
  const rect = container.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;


  if (charEl) {
    if (!e.ctrlKey) clearSelected();

    charEl.classList.add('selected');
    dragging = true;
    startDrag = { x: e.clientX, y: e.clientY };

    // хз крч
    selectedBeforeDrag = Array.from(container.querySelectorAll('.char.selected')).map(el => ({
      el,
      left: parseFloat(el.style.left),
      top: parseFloat(el.style.top)
    }));
    return;
  }

 
  if (!e.ctrlKey) clearSelected();

  drawing = true;
  startFrame = { x: mouseX, y: mouseY };

  frame.classList.add('active');
  frame.style.left = mouseX + 'px';
  frame.style.top = mouseY + 'px';
  frame.style.width = '0px';
  frame.style.height = '0px';
});

document.addEventListener('mousemove', (e) => {
  if (!dragging && !drawing) return; 

  const rect = container.getBoundingClientRect();


  if (dragging) {
    const dx = e.clientX - startDrag.x;
    const dy = e.clientY - startDrag.y;
    selectedBeforeDrag.forEach(item => {
      item.el.style.left = (item.left + dx) + 'px';
      item.el.style.top = (item.top + dy) + 'px';
    });
  }


  if (drawing) {
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const left = Math.min(startFrame.x, x);
    const top = Math.min(startFrame.y, y);
    const width = Math.abs(startFrame.x - x);
    const height = Math.abs(startFrame.y - y);

    frame.style.left = left + 'px';
    frame.style.top = top + 'px';
    frame.style.width = width + 'px';
    frame.style.height = height + 'px';


    container.querySelectorAll('.char').forEach(ch => {
      
      const charLeft = parseFloat(ch.style.left);
      const charTop = parseFloat(ch.style.top);
      const charRight = charLeft + ch.offsetWidth;
      const charBottom = charTop + ch.offsetHeight;


      const frameLeft = left;
      const frameRight = left + width;
      const frameTop = top;
      const frameBottom = top + height;

      
      const isOutside = charRight < frameLeft || 
                        charLeft > frameRight || 
                        charBottom < frameTop || 
                        charTop > frameBottom;

      const inside = !isOutside; 

      if (inside) {
        ch.classList.add('selected');
      } else if (!e.ctrlKey) {
        ch.classList.remove('selected');
      }
    });
  }
});

document.addEventListener('mouseup', () => {
  console.log('мишка'); 
  
  
  if (dragging && selectedBeforeDrag.length === 1) {
    const dragged = selectedBeforeDrag[0];
    const dragRect = dragged.el.getBoundingClientRect();
    let found = null;

    
    container.querySelectorAll('.char').forEach(ch => {
      if (ch === dragged.el) return; 
      
      const r = ch.getBoundingClientRect();
      
      
      const draggedCenterX = dragRect.left + (dragRect.width / 2);
      const draggedCenterY = dragRect.top + (dragRect.height / 2);

      
      const hitX = draggedCenterX > r.left && draggedCenterX < r.right;
      const hitY = draggedCenterY > r.top && draggedCenterY < r.bottom;

      if (hitX && hitY) {
        found = ch; 
      }
    });

    
    if (found) {
      console.log('перетин букв');
      found.style.left = dragged.left + 'px';
      found.style.top = dragged.top + 'px';
    }
  }

  dragging = false;
  drawing = false;
  frame.classList.remove('active');
});
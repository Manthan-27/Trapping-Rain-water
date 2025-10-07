const renderBtn = document.getElementById('render');
const resetBtn = document.getElementById('reset');
const input = document.getElementById('heights');
const totalDiv = document.getElementById('total');
const svg = document.getElementById('viz');

resetBtn.addEventListener('click', () => {
  input.value = '0,4,0,0,0,6,0,6,4,0';
  render();
});
renderBtn.addEventListener('click', render);

function parseHeights(s) {
  return s
    .split(',')
    .map((x) => parseInt(x.trim(), 10))
    .filter((x) => Number.isFinite(x) && x >= 0);
}

function computeWater(heights) {
  const n = heights.length;
  const leftMax = new Array(n).fill(0);
  const rightMax = new Array(n).fill(0);
  const water = new Array(n).fill(0);

  for (let i = 0; i < n; i++)
    leftMax[i] = i === 0 ? heights[0] : Math.max(leftMax[i - 1], heights[i]);
  for (let i = n - 1; i >= 0; i--)
    rightMax[i] = i === n - 1 ? heights[n - 1] : Math.max(rightMax[i + 1], heights[i]);

  let total = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.min(leftMax[i], rightMax[i]) - heights[i];
    water[i] = w > 0 ? w : 0;
    total += water[i];
  }
  return { water, total };
}

function drawSVG(heights, water) {
  const n = heights.length;
  const unit = 20; 
  const barW = 40;
  const gap = 5;
  const pad = 30;
  const maxH = Math.max(...heights.map((h, i) => h + water[i]), 1);
  const width = pad * 2 + n * (barW + gap);
  const height = pad * 2 + (maxH + 1) * unit;

  svg.setAttribute('width', width);
  svg.setAttribute('height', height);
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  while (svg.firstChild) svg.removeChild(svg.firstChild);

  const groundY = height - pad;

  // Draw grid lines
  for (let level = 0; level <= maxH; level++) {
    const y = groundY - level * unit;
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line.setAttribute('x1', 0);
    line.setAttribute('x2', width);
    line.setAttribute('y1', y);
    line.setAttribute('y2', y);
    line.setAttribute('stroke', '#ddd');
    line.setAttribute('stroke-width', '1');
    svg.appendChild(line);
  }

  // Draw blocks and water
  for (let i = 0; i < n; i++) {
    const x = pad + i * (barW + gap);
    const h = heights[i] * unit;
    const y = groundY - h;

    // Block (gray)
    const block = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    block.setAttribute('x', x);
    block.setAttribute('y', y);
    block.setAttribute('width', barW);
    block.setAttribute('height', h);
    block.setAttribute('fill', '#555');
    block.setAttribute('stroke', '#333');
    block.setAttribute('stroke-width', '1');
    svg.appendChild(block);

    // Water 
    if (water[i] > 0) {
      const wh = water[i] * unit;
      const wy = y - wh;
      const wrect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      wrect.setAttribute('x', x);
      wrect.setAttribute('y', wy);
      wrect.setAttribute('width', barW);
      wrect.setAttribute('height', wh);
      wrect.setAttribute('fill', 'skyblue');
      wrect.setAttribute('opacity', '0.7');
      wrect.setAttribute('stroke', '#0077cc');
      wrect.setAttribute('stroke-width', '1');
      svg.appendChild(wrect);
    }

    // Label under each bar
    const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    label.setAttribute('x', x + barW / 2);
    label.setAttribute('y', groundY + 15);
    label.setAttribute('font-size', '12');
    label.setAttribute('text-anchor', 'middle');
    label.textContent = heights[i];
    svg.appendChild(label);
  }
}

function render() {
  const heights = parseHeights(input.value);
  if (heights.length === 0) {
    totalDiv.textContent = 'Enter valid non-negative integers';
    return;
  }
  const { water, total } = computeWater(heights);
  totalDiv.textContent = `Total water: ${total} units`;
  drawSVG(heights, water);
}


render();

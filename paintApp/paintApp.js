const TEST_MODE = true;
let app; 

// TEST FRAMEWORK
const __t = { total: 0, passed: 0, failed: 0 };

function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) throw new Error(`Expected [${expected}] but got [${actual}]`);
    },
    toEqual(expected) {
      const a = JSON.stringify(actual);
      const e = JSON.stringify(expected);
      if (a !== e) throw new Error(`Expected [${e}] but got [${a}]`);
    },
    toBeGreaterThan(expected) {
      if (actual <= expected) throw new Error(`Expected > ${expected} but got ${actual}`);
    },
    toBeLessThan(expected) {
      if (actual >= expected) throw new Error(`Expected < ${expected} but got ${actual}`);
    }
  };
}

function test(description, callback) {
  __t.total++;
  try {
    callback(); 
    console.log(` PASS: ${description}`);
    __t.passed++;
  } catch (error) {
    console.error(` FAIL: ${description}`);
    console.error(`   Example Error: ${error.message}`);
    __t.failed++;
  }
}

function testSummary() {
  console.log(`\n---------------------------------------`);
  console.log(` SUMMARY: ${__t.total} Tests Run`);
  console.log(` Passed:  ${__t.passed}`);
  console.log(` Failed:  ${__t.failed}`);
  console.log(`---------------------------------------\n`);
}


// INHERITANCE 

// Base Class
class UIComponent {
  constructor(x, y, w, h) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
  }

  isMouseInside(mx, my) {
    return mx > this.x && mx < this.x + this.w && my > this.y && my < this.y + this.h;
  }
}

//  Subclass
class Button extends UIComponent {
  constructor(x, y, w, h, onClick, renderFn) {
    super(x, y, w, h); // Calls parent constructor
    this.onClick = onClick;
    this.renderFn = renderFn;
  }

  draw() {
    this.renderFn(this.x, this.y, this.w, this.h);
  }
}

// MAIN APP CLASS

class PaintApp {
  
  constructor() {
    this.fillColor = 'white';
    this.brushSize = 20;
    this.brushShape = 'circle';
    this.eraserOn = false;
    
    //  HISTORY SETTINGS 
    this.history = [];
    this.historyLimit = 15; 

    this.left = 30;
    this.right = 930;
    this.top = 160; 
    this.bottom = 790;
    this.toolbarBottom = 150; 

    this.uiElements = [];
    this.initColorButtons();
    this.initSizeButtons();
    this.initShapeButtons();
    this.initUtilityButtons();
  }

  initColorButtons() {
    const colors = ['white', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'brown', 'black'];
    let startX = 30;
    
    colors.forEach(c => {
      this.uiElements.push(new Button(
        startX, 20, 40, 40, 
        () => this.setColor(c), 
        (x, y, w, h) => { 
            if(this.fillColor === c && !this.eraserOn) stroke(0); else noStroke();
            fill(c); rect(x, y, w, h); 
            noStroke();
        } 
      ));
      startX += 50;
    });
  }

  initSizeButtons() {
    const sizes = [
      { label: 'S', size: 10, x: 500, w: 20 },
      { label: 'M', size: 20, x: 530, w: 30 },
      { label: 'L', size: 35, x: 570, w: 40 }
    ];

    sizes.forEach(s => {
      this.uiElements.push(new Button(
        s.x, 20, s.w, s.w,
        () => this.brushSize = s.size,
        (x, y, w, h) => {
          fill(this.brushSize === s.size ? '#aaa' : '#eee'); 
          rect(x, y, w, h);
          fill(0); textSize(12); text(s.label, x + w/2 - 4, y + h/2 + 4);
        }
      ));
    });
  }

  initShapeButtons() {
    this.uiElements.push(new Button(630, 20, 40, 40, 
      () => this.brushShape = 'circle',
      (x, y) => { 
        fill(this.brushShape === 'circle' ? '#ccc' : 'white'); rect(x, y, 40, 40);
        fill('black'); circle(x + 20, y + 20, 20); 
      }
    ));

    this.uiElements.push(new Button(680, 20, 40, 40,
      () => this.brushShape = 'rect',
      (x, y) => { 
        fill(this.brushShape === 'rect' ? '#ccc' : 'white'); rect(x, y, 40, 40);
        fill('black'); rect(x+10, y+10, 20, 20); 
      }
    ));
    
    this.uiElements.push(new Button(730, 20, 40, 40,
        () => this.brushShape = 'triangle',
        (x, y) => { 
          fill(this.brushShape === 'triangle' ? '#ccc' : 'white'); rect(x, y, 40, 40);
          fill('black'); triangle(x+10, y+30, x+20, y+10, x+30, y+30); 
        }
      ));
  }

  initUtilityButtons() {
    // Eraser
    this.uiElements.push(new Button(780, 30, 60, 25,
      () => this.eraserOn = true,
      (x, y, w, h) => { 
          fill(this.eraserOn ? '#aaa' : 'white'); rect(x, y, w, h); 
          fill(0); textSize(12); text("ERASE", x + 10, y + 17); 
      }
    ));

    // Undo
    this.uiElements.push(new Button(850, 30, 40, 25,
      () => this.undo(),
      (x, y, w, h) => { 
          fill(this.history.length > 0 ? 'white' : '#ddd'); 
          rect(x, y, w, h); 
          fill(this.history.length > 0 ? 0 : '#888'); 
          text("UNDO", x + 4, y + 17); 
      }
    ));

    // Clear
    this.uiElements.push(new Button(900, 30, 50, 25,
      () => {
         this.saveState();
         fill('white'); 
         rect(this.left, this.top, 900, this.bottom - this.top);
      },
      (x, y, w, h) => { fill('white'); rect(x, y, w, h); fill(0); text("CLEAR", x + 5, y + 17); }
    ));
  }


  
  clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  isInsideBounds(x, y) {
    return x > this.left && x < this.right && y > this.top && y < this.bottom;
  }

  saveState() {
    let snapshot = get(this.left, this.top, this.right - this.left, this.bottom - this.top);
    this.history.push(snapshot);
    if (this.history.length > this.historyLimit) {
      this.history.shift(); 
    }
  }

  undo() {
    if (this.history.length > 0) {
      let previousState = this.history.pop();
      image(previousState, this.left, this.top);
    } else {
        console.log("Nothing to undo");
    }
  }

  handleTools(x, y) {
    if (y > this.toolbarBottom) return;

    for (let btn of this.uiElements) {
      if (btn.isMouseInside(x, y)) {
        btn.onClick(); 
        return; 
      }
    }
  }

  setColor(color) {
    this.fillColor = color;
    this.eraserOn = false;
  }

  renderBrush(x, y) {
    fill(this.eraserOn ? 'white' : this.fillColor);
    noStroke();

    if (this.brushShape === 'circle') {
      let cx = this.clamp(x, this.left + this.brushSize / 2, this.right - this.brushSize / 2);
      let cy = this.clamp(y, this.top + this.brushSize / 2, this.bottom - this.brushSize / 2);
      circle(cx, cy, this.brushSize);
    } 
    else if (this.brushShape === 'rect') {
      let rx = this.clamp(x, this.left, this.right - this.brushSize);
      let ry = this.clamp(y, this.top, this.bottom - this.brushSize);
      rect(rx, ry, this.brushSize, this.brushSize);
    } 
    else if (this.brushShape === 'triangle') {
      let tx = this.clamp(x, this.left, this.right - this.brushSize);
      let ty = this.clamp(y - this.brushSize, this.top, this.bottom); 
      triangle(tx, ty + this.brushSize, tx + this.brushSize, ty + this.brushSize, tx + this.brushSize / 2, ty);
    }
  }

  drawInterface() {
    background('#D3D3D3');
    noStroke();
    fill('white');
    rect(this.left, this.top, 900, this.bottom - this.top);
    for (let btn of this.uiElements) {
      btn.draw();
    }
  }

  runTests() {
    console.log("STARTING UNIT TESTS (12 TOTAL)");

    // --- GROUP 1: MATH HELPERS (MAX/MIN) ---
    test("1. Clamp: Standard value remains unchanged", () => {
       expect(this.clamp(5, 1, 10)).toBe(5);
    });

    test("2. Clamp: Maximum limit works", () => {
       // Should clamp 100 down to 10
       expect(this.clamp(100, 1, 10)).toBe(10); 
    });

    test("3. Clamp: Minimum limit works", () => {
       // Should clamp -50 up to 1
       expect(this.clamp(-50, 1, 10)).toBe(1); 
    });

    test("4. InsideBounds: Returns true when inside", () => {
       expect(this.isInsideBounds(50, 200)).toBe(true);
    });

    test("5. InsideBounds: Returns false when outside", () => {
       expect(this.isInsideBounds(10, 50)).toBe(false);
    });


    // --- GROUP 2: INHERITANCE ---
    test("6. Inheritance: Button extends UIComponent", () => {
       let b = new Button(0,0,10,10);
       // Check if it has 'x' property from parent
       expect(b.x).toBe(0); 
    });

    test("7. Inheritance: Button uses Parent method", () => {
       let b = new Button(10, 10, 50, 50);
       // Calling parent method isMouseInside
       expect(b.isMouseInside(20, 20)).toBe(true);
    });


    test("8. Tool: Clicking RED sets color", () => {
      this.handleTools(100, 40); 
      expect(this.fillColor).toBe('red');
    });

    test("9. Tool: Clicking SHAPE changes shape", () => {
      this.handleTools(640, 30); // Inside circle button
      expect(this.brushShape).toBe('circle');
    });
    
    test("10. Tool: Eraser toggle works", () => {
      this.handleTools(800, 40); // CHANGED TO 40 (Safe middle value)
      expect(this.eraserOn).toBe(true);
    });

    test("11. Brush Size: Minimum (Small)", () => {
       this.handleTools(510, 30); // Click 'S' button
       expect(this.brushSize).toBe(10); // Expect Min Size
    });

    test("12. Brush Size: Maximum (Large)", () => {
       this.handleTools(590, 30); // Click 'L' button
       expect(this.brushSize).toBe(35); // Expect Max Size
    });

    testSummary();
  }
}

// P5.js Global Functions 

function setup() {
  createCanvas(960, 820);
  app = new PaintApp();
  app.drawInterface();
  
  if (TEST_MODE) {
    app.runTests();
  }
}

function mousePressed() {
  if (app.isInsideBounds(mouseX, mouseY)) {
    app.saveState();
  }
}

function keyPressed() {
  if (key === 'z' && (keyIsDown(CTRL) || keyIsDown(COMMAND))) {
    app.undo();
  }
}

function draw() {
  if (app.isInsideBounds(mouseX, mouseY)) cursor(HAND);
  else if (mouseY < app.toolbarBottom) cursor(ARROW);
  else cursor('not-allowed');

  if (mouseIsPressed) {
    app.handleTools(mouseX, mouseY);
    
    let d = dist(mouseX, mouseY, pmouseX, pmouseY);
    if (d > 0) {
      let stepSize = Math.max(1, app.brushSize / 10); 
      for (let i = 0; i <= d; i += stepSize) {
        let lerpX = lerp(pmouseX, mouseX, i / d);
        let lerpY = lerp(pmouseY, mouseY, i / d);
        if (app.isInsideBounds(lerpX, lerpY)) {
          app.renderBrush(lerpX, lerpY);
        }
      }
    } else {
      if (app.isInsideBounds(mouseX, mouseY)) {
        app.renderBrush(mouseX, mouseY);
      }
    }
  }
}
// letter variables
let rings = [];
let numRing = 8;
let fonts = [];

let blowSound;

// ml5 variables
let faceMesh;
let video;
let faces = [];
let options = { maxFaces: 5, refineLandmarks: false, flipped: true };
let previousLipDistance = [];


function preload(){
  faceMesh = ml5.faceMesh(options);

  fonts[0] = loadFont ("fonts/RobotoFlex.ttf");
  fonts[1] = loadFont ("fonts/Satoshi-Variable.ttf");
  fonts[2] = loadFont ("fonts/Trap-SemiBold.otf");
  blowSound = loadSound("blow.mp3");

}
 
function setup() {
  createCanvas(windowWidth, windowHeight);
  video = createCapture(VIDEO,{flipped: true} );
  video.hide();
  // Start detecting faces from the webcam video
  faceMesh.detectStart(video, gotFaces);
  for (let i=0; i<numRing; i++){
    rings[i] = [];
    
    
    let r=30+i*15;
    let circumference = 2 * PI * r;
    let fontSize =10+i*3;
    let font = fonts[i%fonts.length];
    let num = floor(circumference/ fontSize);
    
    for (let j=0; j<num; j++){
      let angle= TWO_PI/ num * j;
      let x = width/2 + r * cos(angle);
      let y = height/2 + r * sin(angle);
      rings[i].push(new Letter(x,y, fontSize, font));
  }
  }
  
}

function draw() {
  background(220);
  
 drawVideoWithAspect();
// Title
fill('#8ED1FC'); // white text
stroke(0); // optional black outline
strokeWeight(1);
textFont(fonts[2]); // Trap font
textSize(64); // adjust as needed
textAlign(CENTER, TOP);
text("SIGH OUT!", width / 2, 20);

// Description / Guide
noStroke();
textFont(fonts[1]); // Satoshi font
textSize(24); // smaller
textAlign(CENTER, TOP);
text("Open your mouth to blow letters into the sky. Works with multiple people!", width / 2, 100);

  // Loop through all detected faces
for (let f = 0; f < faces.length; f++) {
    let face = faces[f];
    if (!face.lips) continue;

    let topLeftLip = createVector(face.lips.x, face.lips.y);
    let bottomRightLip = createVector(
        face.lips.x + face.lips.width,
        face.lips.y + face.lips.height
    );
    let centerLip = createVector(face.lips.centerX, face.lips.centerY);

    // draw markers (optional)
    noFill();
    stroke(0, 255, 0);
    ellipse(topLeftLip.x, topLeftLip.y, 10, 10);
    ellipse(bottomRightLip.x, bottomRightLip.y, 10, 10);
    ellipse(centerLip.x, centerLip.y, 10, 10);

    let lipDistance = dist(
        topLeftLip.x,
        topLeftLip.y,
        bottomRightLip.x,
        bottomRightLip.y
    );

    // initialize storage for this face
    if (!previousLipDistance[f]) {
        previousLipDistance[f] = lipDistance;
        continue;
    }

    // Blow detection for THIS person
    if (previousLipDistance[f] > 90 && previousLipDistance[f] - lipDistance > 5) {
        for (let i = 0; i < rings.length; i++) {
            for (let j = 0; j < rings[i].length; j++) {
                trigger(rings[i][j], centerLip);
            }
        }
      if (blowSound.isPlaying() === false) {
        blowSound.play();
    }
        print("triggered by face " + f);
    }

    previousLipDistance[f] = lipDistance;
}


  for (let i=0; i<rings.length; i++){
    for(let j=0; j<rings[i].length; j++){
      
      
      rings[i][j].update();
      rings[i][j].display();
    }
    
  }

 
  
}
function trigger(letter, mouth){
  let force = p5.Vector.sub(letter.position,mouth);
  let distance = force.mag();
  force.normalize();
  
  let magnitude = map(distance,0, width, 0.1,1) * random(1,2);
  force.mult(magnitude);
  letter.applyForce(force);
  
  letter.angleV= map(distance,0,width,0.01,0.1) * random(1,3);
  
  letter.color = color(
    map(distance, 0, width, 255, 50), 
    map(distance, 0, width, 100, 255), 
    map(distance, 0, width, 200, 50), 
    200
  );
  
}
 function gotFaces(results) {
  // Save the output to the faces variable
  faces = results;
  }
function restart() {
  rings = []; // clear all rings

  // recreate the original rings
  for (let i = 0; i < numRing; i++) {
    rings[i] = [];
    let r = 30 + i * 15;
    let circumference = 2 * PI * r;
    let fontSize = 10 + i * 3;
    let font = fonts[i % fonts.length];
    let num = floor(circumference / fontSize);

    for (let j = 0; j < num; j++) {
      let angle = TWO_PI / num * j;
      let x = width / 2 + r * cos(angle);
      let y = height / 2 + r * sin(angle);
      rings[i].push(new Letter(x, y, fontSize, font));
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function drawVideoWithAspect() {
  let vidW = video.width;
  let vidH = video.height;

  // sometimes p5 reports 0x0 for a few frames
  if (vidW === 0 || vidH === 0) return;

  let canvasW = width;
  let canvasH = height;

  // scale to fit canvas WHILE keeping aspect ratio
  let scale = min(canvasW / vidW, canvasH / vidH);

  let displayW = vidW * scale;
  let displayH = vidH * scale;

  // center video
  let x = (canvasW - displayW) / 2;
  let y = (canvasH - displayH) / 2;

  drawVideoCover();
;
}


function drawVideoCover() {
  let vidW = video.width;
  let vidH = video.height;
  let canvasW = width;
  let canvasH = height;

  // SCALE to COVER → use max, not min
  let scale = max(canvasW / vidW, canvasH / vidH);

  let displayW = vidW * scale;
  let displayH = vidH * scale;

  // center the cropped video
  let x = (canvasW - displayW) / 2;
  let y = (canvasH - displayH) / 2;

  image(video, x, y, displayW, displayH);
}



function keyPressed() {
  // Press any key to spawn 10 random letters
  for (let i = 0; i < 10; i++) {
    let x = random(width);
    let y = random(height);
    let font = random(fonts);
    let fontSize = random(12, 30);
    rings.push([new Letter(x, y, fontSize, font)]);
  }
  if (key === 'R' || key === 'r') {
    restart(); // press R to restart
  } 
  else {
    // Press any other key to spawn 10 random letters anywhere
    for (let i = 0; i < 10; i++) {
      let x = random(width);
      let y = random(height);
      let font = random(fonts);
      let fontSize = random(12, 30);
      rings.push([new Letter(x, y, fontSize, font)]);
    }
  }
}

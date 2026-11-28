const canvas = document.querySelector(".my-canvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
ctx.canvas.width = 480;
ctx.canvas.height = 320;
ctx.lineCap = "round";


const drawButton = document.querySelector(".draw-button");
const eraseButton = document.querySelector(".erase-button");
const stampButton = document.querySelector(".stamp-button");
const undoButton = document.querySelector(".undo-button");
const clearButton = document.querySelector(".clear-button");
const sizeInput = document.querySelector(".size-input");
const colorInput = document.querySelector(".color-input");


const stampSize = 30;
const stampSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24"><path fill="black" d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>';
const stampImg = document.createElement("img");
stampImg.src = "data:image/svg+xml," + encodeURIComponent(stampSvg);


let mode = "draw";
let history = [];

let lastX = 0;
let lastY = 0;


function saveState() 
{
    const imageData = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
    history.push(imageData);
}


function onStart(x, y) 
{
    saveState();

    if (mode === "stamp") 
    {
        ctx.drawImage(stampImg, x - stampSize / 2, y - stampSize / 2, stampSize, stampSize);
        return;
    }

    lastX = x;
    lastY = y;
    onDraw(x + 0.1, y);
}


function onDraw(x, y) {
    if (mode === "stamp") 
    {
        return;
    }

    if (mode === "erase") 
    {
        ctx.strokeStyle = "white";
    }
    else 
    {
        ctx.strokeStyle = colorInput.value;
    }

    ctx.lineWidth = sizeInput.value;

    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();

    lastX = x;
    lastY = y;
}


function onIdle(x, y) 
{
    lastX = x;
    lastY = y;
}


function changeMode(newMode, activeBtn) 
{
    mode = newMode;

    const prevActive = document.querySelector(".active");
    if (prevActive)
    {
        prevActive.classList.remove("active");
    }
    activeBtn.classList.add("active");
}


function undo() 
{
    if (history.length > 0) 
    {
        const previous = history.pop();
        ctx.putImageData(previous, 0, 0);
    }
}


function clearCanvas() 
{
    saveState();
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}


function state(onStart, onDraw, onIdle) {
    let currentState = "idle";

    return{
        next: function (event)
        {
            if (event.type === "mousemove") 
            {
                if (currentState === "idle") 
                {
                    onIdle(event.offsetX, event.offsetY);
                } 
                else if (currentState === "draw") 
                {
                    onDraw(event.offsetX, event.offsetY);
                }
            }

            if (event.type === "mousedown") 
            {
                if (currentState === "idle" && event.button === 0) 
                {
                    currentState = "draw";
                    onStart(event.offsetX, event.offsetY);
                }
            }

            if (event.type === "mouseup") 
            {
                if (currentState === "draw") 
                {
                    currentState = "idle";
                }
            }
        }
    };
}


const stateMachine = state(onStart, onDraw, onIdle);

canvas.addEventListener("mousemove", function (event) {
    stateMachine.next(event);
});
canvas.addEventListener("mousedown", function (event) {
    stateMachine.next(event);
});
canvas.addEventListener("mouseup", function (event) {
    stateMachine.next(event);
});
window.addEventListener("mouseup", function (event) {
    stateMachine.next(event);
});
drawButton.addEventListener("click", function () {
    changeMode("draw", drawButton);
});
eraseButton.addEventListener("click", function () {
    changeMode("erase", eraseButton);
});
stampButton.addEventListener("click", function () {
    changeMode("stamp", stampButton);
});

undoButton.addEventListener("click", undo);
clearButton.addEventListener("click", clearCanvas);

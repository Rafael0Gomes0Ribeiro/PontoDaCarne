const MATRIX_SIZE = 20; 

const imageInput = document.getElementById('imageInput');
const originalPreview = document.getElementById('originalPreview');
const mathCanvas = document.getElementById('mathCanvas');
const analyzeBtn = document.getElementById('analyzeBtn');
const meatResult = document.getElementById('meatResult');
const resultSection = document.getElementById('resultSection');

let userMatrixR = [], userMatrixG = [], userMatrixB = [];

imageInput.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(event) {
        originalPreview.src = event.target.result;
        originalPreview.onload = () => {
            processDeepCenter(originalPreview);
            document.getElementById('previewContainer').classList.remove('hidden');
            document.getElementById('actionArea').classList.remove('hidden');
            resultSection.classList.add('hidden');
        };
    };
    reader.readAsDataURL(file);
});

function processDeepCenter(img) {
    const ctx = mathCanvas.getContext('2d');
    mathCanvas.width = MATRIX_SIZE;
    mathCanvas.height = MATRIX_SIZE;

    // Foco de 20% no miolo para máxima precisão
    const size = Math.min(img.naturalWidth, img.naturalHeight) * 0.20;
    const sx = (img.naturalWidth - size) / 2;
    const sy = (img.naturalHeight - size) / 2;

    ctx.drawImage(img, sx, sy, size, size, 0, 0, MATRIX_SIZE, MATRIX_SIZE);
    const data = ctx.getImageData(0, 0, MATRIX_SIZE, MATRIX_SIZE).data;

    userMatrixR = []; userMatrixG = []; userMatrixB = [];
    for (let i = 0; i < data.length; i += 4) {
        userMatrixR.push(data[i]);
        userMatrixG.push(data[i+1]);
        userMatrixB.push(data[i+2]);
    }
}

analyzeBtn.addEventListener('click', () => {
    const r = userMatrixR.reduce((a,b)=>a+b)/userMatrixR.length;
    const g = userMatrixG.reduce((a,b)=>a+b)/userMatrixG.length;
    const b = userMatrixB.reduce((a,b)=>a+b)/userMatrixB.length;

    // Diferença entre canais (O quanto o vermelho se destaca)
    const gapRG = r - g; 
    const gapRB = r - b;
    
    // Saturação média: carnes cinzas/marrons têm saturação baixa
    const saturation = Math.max(r, g, b) - Math.min(r, g, b);

    let finalName = "";
    let finalColor = "";

    /**
     * LÓGICA DE DECISÃO REFINADA (GABARITO):
     */

    // 1. BEM PASSADA: Se a saturação for baixa (tons de cinza/marrom equilibrados)
    // Ou se a cor for predominantemente escura/marrom (gap pequeno)
    if (saturation < 45 || gapRG < 40) {
        finalName = "BEM PASSADA";
        finalColor = "#5c4033"; 
    } 
    // 2. MAL PASSADA: Se o vermelho explodir em relação ao verde (Rosa Forte)
    else if (gapRG > 90) {
        finalName = "MAL PASSADA";
        finalColor = "#d90429";
    } 
    // 3. AO PONTO: O equilíbrio suculento (Rosinhas mais claros)
    else {
        finalName = "AO PONTO";
        finalColor = "#ef233c";
    }

    meatResult.innerText = finalName;
    meatResult.style.color = finalColor;
    document.getElementById('detectedColor').style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
    
    const ref = finalName === "MAL PASSADA" ? "rgb(255,20,30)" : 
                finalName === "AO PONTO" ? "rgb(220,160,160)" : "rgb(110,90,80)";
    document.getElementById('referenceColor').style.backgroundColor = ref;

    resultSection.classList.remove('hidden');
    resultSection.scrollIntoView({ behavior: 'smooth' });
});
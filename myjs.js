const URL = "mymodel/"; 

let model, labelContainer, maxPredictions;

const resultTitle = document.getElementById("result-title");
const resultDesc = document.getElementById("result-desc");
const paletteContainer = document.getElementById("palette-container");
const body = document.body;

const colorData = {
    "봄 웜톤": {
        title: "화사한 '봄 웜톤 (Spring)'",
        desc: "생기 있고 따뜻한 이미지를 가지고 계시네요! <br>복숭아빛 코랄, 옐로우 베이스의 밝은 색상이 잘 어울립니다.",
        bg: "#FFFAEB",
        palette: ["#FF7F50", "#FFD700", "#FFAA88", "#98FB98"]
    },
    "여름 쿨톤": {
        title: "청량한 '여름 쿨톤 (Summer)'",
        desc: "맑고 깨끗한 이미지가 매력적입니다. <br>파스텔 톤, 라벤더, 화이트 계열이 찰떡입니다.",
        bg: "#F0F8FF",
        palette: ["#E6E6FA", "#87CEFA", "#FFB6C1", "#D8BFD8"]
    },
    "가을 웜톤": {
        title: "그윽한 '가을 웜톤 (Autumn)'",
        desc: "성숙하고 분위기 있는 아우라가 느껴집니다. <br>카키, 브라운, 머스타드 등 깊은 색감이 잘 어울려요.",
        bg: "#FAF0E6",
        palette: ["#8B4513", "#DAA520", "#556B2F", "#CD5C5C"]
    },
    "겨울 쿨톤": {
        title: "시크한 '겨울 쿨톤 (Winter)'",
        desc: "선명하고 도시적인 이미지가 돋보입니다. <br>블랙&화이트, 쨍한 레드, 로얄 블루가 베스트입니다.",
        bg: "#F5F5F5",
        palette: ["#000000", "#FFFFFF", "#DC143C", "#000080"]
    }
};

async function init() {
    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    try {
        model = await tmImage.load(modelURL, metadataURL);
        maxPredictions = model.getTotalClasses();
        labelContainer = document.getElementById("label-container");
        
        for (let i = 0; i < maxPredictions; i++) {
            labelContainer.appendChild(document.createElement("div"));
        }
    } catch (e) {
        resultTitle.innerHTML = "모델 로딩 실패";
    }
}

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const imgElement = document.getElementById("uploadedImage");
    const reader = new FileReader();

    reader.onload = function (e) {
        imgElement.src = e.target.result;
        resultTitle.innerHTML = "퍼스널 컬러 분석 중...";
        resultDesc.innerHTML = "잠시만 기다려주세요.";
        paletteContainer.innerHTML = "";

        imgElement.onload = function () {
            predict(imgElement);
        };
    };
    reader.readAsDataURL(file);
}

async function predict(imageElement) {
    const prediction = await model.predict(imageElement);

    let highestProb = 0;
    let bestClass = "";

    for (let i = 0; i < maxPredictions; i++) {
        const classPrediction = prediction[i].className + ": " + prediction[i].probability.toFixed(2);
        labelContainer.childNodes[i].innerHTML = classPrediction;

        if (prediction[i].probability > highestProb) {
            highestProb = prediction[i].probability;
            bestClass = prediction[i].className;
        }
    }

    showResult(bestClass);
}

function showResult(className) {
    const data = colorData[className];

    if (!data) {
        resultTitle.innerHTML = "알 수 없는 결과";
        return;
    }

    resultTitle.innerText = data.title;
    resultDesc.innerHTML = data.desc;
    
    body.style.backgroundColor = data.bg;

    paletteContainer.innerHTML = "";
    
    data.palette.forEach(colorCode => {
        const colorChip = document.createElement("div");
        colorChip.classList.add("color-chip");
        colorChip.style.backgroundColor = colorCode;
        colorChip.title = colorCode;
        paletteContainer.appendChild(colorChip);
    });
}

init();
document.getElementById("imageInput").addEventListener("change", handleImageUpload);
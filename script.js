
// 1. HTML 요소 가져오기

const wordList = document.getElementById("wordList");
const wordCount = document.getElementById("wordCount");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");


// 2. 영단어를 저장할 배열

let words = [];


// 3. JSON 파일 불러오기

async function loadWords() {

    try {

        const response = await fetch(
            "./words.json",
            { cache: "no-store" }
        );

        if (!response.ok) {
            throw new Error("단어 파일을 불러올 수 없습니다.");
        }

        words = await response.json();

        if (!Array.isArray(words)) {
            throw new Error("단어 데이터는 배열이어야 합니다.");
        }

        updateList();

    } catch (error) {

        console.error(error);

        wordList.replaceChildren();

        const message = createElement(
            "div",
            "empty-message",
            "단어 데이터를 불러오지 못했습니다."
        );

        wordList.appendChild(message);

    }

}


// 4. HTML 요소 생성 보조 함수

function createElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;

}


// 5. 개별 영단어 카드 생성

function createWordCard(word) {

    const card = createElement("article", "word-card");


    // 5-1. 단어 제목

    const header = createElement("button", "word-header");

    header.type = "button";
    header.setAttribute("aria-expanded", "false");

    const titleGroup = createElement("span");

    const title = createElement(
        "span",
        "word-title",
        word.word
    );

    const info = createElement(
        "span",
        "word-info",
        `${word.pos} · ${word.pronunciation || ""}`
    );

    titleGroup.append(title, info);

    const arrow = createElement("span", "arrow", "▼");

    header.append(titleGroup, arrow);


    // 5-2. 숨겨진 뜻

    const meaning = createElement("button", "meaning");

    meaning.type = "button";
    meaning.setAttribute("aria-expanded", "false");

    const meaningText = createElement(
        "span",
        "meaning-text",
        (word.meanings || []).join(", ")
    );

    meaning.appendChild(meaningText);

    meaning.addEventListener("click", () => {

        const revealed = meaning.classList.toggle("revealed");

        meaning.setAttribute(
            "aria-expanded",
            String(revealed)
        );

    });


    // 5-3. 변형형 상세 정보

    const details = createElement("div", "details");

    details.hidden = true;

    const forms = word.forms || {};

    for (const [label, value] of Object.entries(forms)) {

        const row = createElement("div", "form-row");

        const labelElement = createElement(
            "span",
            "form-label",
            label
        );

        const valueElement = createElement(
            "span",
            "form-value",
            value
        );

        row.append(labelElement, valueElement);

        details.appendChild(row);

    }


    // 5-4. 예문

    if (word.example) {

        const example = createElement(
            "div",
            "example",
            word.example
        );

        details.appendChild(example);

    }


    // 5-5. 단어 클릭 시 상세 정보 펼치기

    header.addEventListener("click", () => {

        details.hidden = !details.hidden;

        header.setAttribute(
            "aria-expanded",
            String(!details.hidden)
        );

    });


    // 5-6. 카드 구성 완료

    card.append(header, meaning, details);

    return card;

}


// 6. 전체 단어 목록 출력

function renderWords(wordArray) {

    wordList.replaceChildren();

    wordCount.textContent = wordArray.length;

    if (wordArray.length === 0) {

        const message = createElement(
            "div",
            "empty-message",
            "표시할 영단어가 없습니다."
        );

        wordList.appendChild(message);

        return;

    }

    for (const word of wordArray) {

        const card = createWordCard(word);

        wordList.appendChild(card);

    }

}


// 7. 검색 및 정렬

function updateList() {

    const keyword = searchInput.value
        .trim()
        .toLowerCase();

    const sortType = sortSelect.value;

    let result = words.filter(word =>

        word.word.toLowerCase().includes(keyword)

    );

    if (sortType === "alphabet") {

        result.sort((a, b) =>
            a.word.localeCompare(b.word, "en")
        );

    } else if (sortType === "recent") {

        result.reverse();

    }

    renderWords(result);

}


// 8. 이벤트 등록

searchInput.addEventListener("input", updateList);

sortSelect.addEventListener("change", updateList);


// 9. 프로그램 최초 실행

loadWords();

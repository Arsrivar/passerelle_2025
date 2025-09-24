/**
 * We will build this game step by step together.
 * You will make some changes to make it your own.
 * 
 * @todo :
 * - Load current api languages.
 * - Add levels and auto increase word count and length.
 * - Add penalty when user skips word.
 * - Add username associated with the records.
 * - Improve display.
 */
this.onload = async ()=>{
    /*********************************************
     * VARIABLES
     ********************************************/
    let randomWords=''; // The words sentence the user needs to type.
    let startTime=0; // Timestamp when the user starts typing.
    let timerRecorded=0; // Elapsed time in seconds.
    let intervalID=0;// an ID for the Timer so that we can stop it.
    let allRecords = []; // Array of timer recorded.
    let lastWasDead = false; // Trick for ô style double strokes

    /*********************************************
     * CONSTANTS
     ********************************************/
    const apiUrl = "https://random-word-api.herokuapp.com";

    /**
     * get the HTML elements
     */
    const randomWordP = document.querySelector('#randomword');// get the html element for randWord
    const timerP = document.querySelector("#timer");// get the timer P element
    const startBtn = document.querySelector('#startgame');// start button
    const allRecordsOL = document.querySelector('#allRecords'); // list of records
    const nbWordInput = document.querySelector("#nb");
    const lengthInput = document.querySelector("#len");// Gets the input element for word length
    const typeWordP = document.querySelector('#typedword');// get the html element for user typed

    // Timer update function
    function updateTimer() {
        if (startTime > 0) {
            timerRecorded = (Date.now() - startTime) / 1000; // Calculate elapsed time in seconds
            timerP.textContent = `time: ${timerRecorded.toFixed(2)}s`; // Update display
        }
    }

    // Add an event listener to listen to keyboard type.
    typeWordP.addEventListener('input',onInput);
    startBtn.addEventListener('click',startGame); // listen to click on start button

    document.addEventListener('keydown', (event) => {
        const keyTyped = event.key;
        if (keyTyped === "Dead") {
            // Trick for ô style double strokes.
            lastWasDead = true;
        } else {
            lastWasDead = false;
            if(keyTyped === "Enter"){
                startGame();
            } else if (timerRecorded > 0 && (event.key === 'Backspace' || event.key === 'Delete')) {
                // Delete or backspace.
                console.log('keydown');
                onInput(null);
            }
        }
    });
const createLanguageButtons = (languages) => {
    const languagesDiv = document.getElementById("languages");
    languages.forEach(lang => {
        const label = document.createElement("label");
        label.setAttribute("for", lang);
        label.textContent = lang.charAt(0).toUpperCase() + lang.slice(1);
        const input = document.createElement("input");
        input.setAttribute("type", "radio");
        input.setAttribute("name", "lang");
        input.setAttribute("value", lang);
        if (lang === "en") {
            input.setAttribute("checked", "checked");
        }
        languagesDiv.appendChild(label);
        languagesDiv.appendChild(input);
    });

    
};

    async function startGame(){
        clearInterval(intervalID); // Reset the interval loop
        // Get language
        const langInput = document.querySelector("[name='lang']:checked");
        // Fetch the random from the API.
        randomWords = await getRandomWord(lengthInput.value, nbWordInput.value, langInput.value);
        randomWordP.textContent = randomWords; // put the random word in the P element
        // Resetting 
        typeWordP.innerHTML = typeWordP.value = "";
        timerRecorded = 0;
        startTime = Date.now(); // Set start time to current timestamp
        // Start the timer.
        intervalID = setInterval(updateTimer,10);
        // Stop blinking
        timerP.classList.remove('blink');
        randomWordP.classList.remove('blink');
        // Putting the mouse caret in the text box.
        // Opposite is call blur.
        typeWordP.focus();
    }

    /**
     * Handles user input events - checks typed text against target word
     * @param event
     */
    function onInput(event){
        let typedString = typeWordP.textContent;
        if(event==null){
            typedString = typedString.slice(-1);
        }
        checkWord(typedString);
        if(!lastWasDead){
            randomWordP.innerHTML = wordHighlighter(typedString);
        }
    }

    /**
     * Highlights correct and incorrect characters in the target word
     * @param text
     * @returns {string}
     */
    function wordHighlighter(text){
        let displayText = '';
        let end = randomWords.substring(text.length);
        
        for (let i = 0; i < text.length; i++) {
            // Loop through all char of typed and compare to the current word
            // and replace spaces by non breaking spaces...
            const charA = text[i].replace(/ /g, '\u00A0').charCodeAt(0);
            const charB = randomWords[i].replace(/ /g, '\u00A0').charCodeAt(0);
            console.log(text[i], text[i] == ' ', charA, randomWords[i]== ' ', charB);
            if (charA == charB) {
                displayText += `<span class="correct">${randomWords[i]}</span>`;
            } else {
                displayText += `<span class="wrong">${randomWords[i]}</span>`;
            }
        }
        return displayText + end;
    }

    /**
     * Checks if the typed word matches the target word and handles completion
     * @param {String} typed
     */
    function checkWord(typed){
        // Check if the typed text exactly matches the target words
        if(typed === randomWords){
            clearInterval(intervalID);
            typeWordP.blur();
            timerP.setAttribute("class","blink");
            randomWordP.classList.add("blink");
            allRecords.push( {time: timerRecorded, word:typed });
            allRecords.sort((a, b) => a.time - b.time);
            allRecordsOL.innerHTML = "";
            allRecords.forEach(element => {
                const li = document.createElement("li");
                li.textContent = `${element.time.toFixed(2)}s (${element.word})`;
                allRecordsOL.appendChild(li);
            });
            timerRecorded = 0;
            startTime = 0;
        }
    }

    /**
     * Fetches random words from the API based on parameters
     * @param lngth - length of words
     * @param nmber - number of words
     * @param lng - language
     * @returns {Promise<*>}
     */
    async function getRandomWord(lngth, nmber, lng){
        // String interpolated url with parameters as variables
        console.log(lng);
        const url = `${apiUrl}/word?length=${lngth}&number=${nmber}&lang=${lng}`;
        // Call http.
        const response = await fetch(url);
        // Get the response data.
        const data = await response.json();
        // Return the data to the function call.
        return data.join(" ");
    }
    getLanguages().then(()=>{
        startBtn.computedStyleMap.display='inline-block';
        window.addEventListener('keydown',onKeyDown);
        startBtn.addEventListener('click', startGame);
    })}
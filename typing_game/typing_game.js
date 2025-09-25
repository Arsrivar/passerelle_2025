/**
 * We will build this game step by step together.
 * You will make some changes to make it your own.
 * 
 * @todo :
 * - Load current api languages.
 *      1. Fetch the language list from the API <<<<<<
 *      2. Loop through it
 *      3. Create input buttons in the loop
 *      3. add the inputs in div id="languages" ()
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

    // Apply saved theme (from settings page)
    try {
        const savedTheme = localStorage.getItem('tg_theme');
        if (savedTheme === 'light' || savedTheme === 'dark') {
            document.body.dataset.theme = savedTheme;
        }
    } catch (_) {}

    /**
     * get the HTML elements
     */
    const randomWordP = document.querySelector('#randomword');// get the html element for randWord
    const timerP = document.querySelector("#timer");// get the timer P element
    const startBtn = document.querySelector('#startgame');// start/stop button
    const lastTimeSpan = document.querySelector('#lastTime');
    const nbWordInput = document.querySelector("#nb");
    const lengthInput = document.querySelector("#len");// Gets the input element for word length
    const typeWordP = document.querySelector('#typedword');// get the html element for user typed
    const languagesDiv = document.querySelector('#languages'); // container for language radio buttons

    // Timer update function
    function updateTimer() {
        if (startTime > 0) {
            timerRecorded = (Date.now() - startTime) / 1000; // Calculate elapsed time in seconds
            timerP.textContent = `time: ${timerRecorded.toFixed(2)}s`; // Update display
        }
    }

    // Load saved records
    try {
        const saved = JSON.parse(localStorage.getItem('tg_records')||'[]');
        if (Array.isArray(saved)) allRecords = saved;
    } catch(_) {}

    // Build languages from API
    await loadLanguages();

    // Add an event listener to listen to keyboard type.
    typeWordP.addEventListener('input',onInput);
    // Toggle start/stop on single button
    startBtn.addEventListener('click', () => {
        if (startTime > 0) {
            stopGame();
        } else {
            startGame();
        }
    });
    // Username feature removed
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
    async function startGame(){
        clearInterval(intervalID); // Reset the interval loop
        // Get language
        const langInput = document.querySelector("[name='lang']:checked");
        const langValue = langInput ? langInput.value : 'en';
        // Fetch the random from the API with fallback.
        try {
            randomWords = await getRandomWord(lengthInput.value, nbWordInput.value, langValue);
        } catch(err){
            console.warn('Falling back to local words due to error:', err);
            randomWords = fallbackGenerateWords(Number(lengthInput.value)||2, Number(nbWordInput.value)||1, langValue).join(' ');
        }
        randomWordP.textContent = randomWords; // put the random word in the P element
        // Resetting 
        typeWordP.innerHTML = typeWordP.value = "";
        timerRecorded = 0;
        startTime = Date.now(); // Set start time to current timestamp
        // Start the timer.
        intervalID = setInterval(updateTimer,10);
        // Update button label
        startBtn.textContent = "Stop";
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
    async function stopGame(){
        clearInterval(intervalID);
        startTime = 0;
        timerRecorded = 0;
        timerP.textContent = `time: 0.00s`; 
        randomWordP.textContent = "Click Start to play again!";
        typeWordP.innerHTML = typeWordP.value = "";
        typeWordP.blur();
        timerP.classList.remove('blink');
        randomWordP.classList.remove('blink');
        // Update button label
        startBtn.textContent = "Start";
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
            const username = (localStorage.getItem('tg_username')||'').trim();
            const record = { time: timerRecorded, word: typed, user: username, ts: Date.now() };
            allRecords.push(record);
            try { localStorage.setItem('tg_records', JSON.stringify(allRecords)); } catch(_) {}
            if (lastTimeSpan) lastTimeSpan.textContent = `${timerRecorded.toFixed(2)}s`;
            timerRecorded = 0;
            startTime = 0;
            // Reset button label on completion
            startBtn.textContent = "Start";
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
        const url = `${apiUrl}/word?length=${lngth}&number=${nmber}&lang=${lng}`;
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data) || data.length === 0) throw new Error('Empty data');
            return data.join(" ");
        } catch (e) {
            // Fallback to local generation
            const words = fallbackGenerateWords(Number(lngth)||2, Number(nmber)||1, lng);
            return words.join(' ');
        }
    }

    // Local fallback generator when API is unavailable.
    function fallbackGenerateWords(length, count, lang){
        const dict = getLocalDictionary(lang);
        const filtered = dict.filter(w => w.length >= Math.max(1, length));
        const source = filtered.length ? filtered : dict;
        const out = [];
        for (let i=0; i<count; i++){
            if (source.length) {
                out.push(source[Math.floor(Math.random()*source.length)]);
            } else {
                out.push(randomLetters(length));
            }
        }
        return out;
    }
    function randomLetters(n){
        const letters = 'abcdefghijklmnopqrstuvwxyz';
        let s='';
        for (let i=0;i<n;i++) s += letters[Math.floor(Math.random()*letters.length)];
        return s;
    }
    function getLocalDictionary(lang){
        const common = ['alpha','bravo','charlie','delta','echo','foxtrot','golf','hotel','india','juliet','kilo','lima','mike','november','oscar','papa','quebec','romeo','sierra','tango','uniform','victor','whiskey','xray','yankee','zulu'];
        const maps = {
            en: common,
            fr: ['bonjour','fromage','baguette','rouge','bleu','vert','chat','chien','voiture','maison','ecole','amour','temps','pluie','soleil'],
            de: ['hallo','welt','brot','wasser','schule','haus','auto','katze','hund','baum','blume','licht','tag','nacht'],
            es: ['hola','mundo','pan','agua','escuela','casa','coche','gato','perro','arbol','flor','luz','dia','noche'],
            it: ['ciao','mondo','pane','acqua','scuola','casa','auto','gatto','cane','albero','fiore','luce','giorno','notte']
        };
        return maps[lang] || common;
    }
    // Username feature removed

    /**
     * Fetch available languages and populate the #languages container with radio buttons
     */
    async function loadLanguages(){
        try{
            const res = await fetch(`${apiUrl}/languages`);
            const langs = await res.json(); // expected array of codes: ["en","fr",...]
            if(!Array.isArray(langs) || langs.length === 0){
                console.warn('Languages API returned empty or invalid response. Keeping existing options.');
                return;
            }
            // Clear current content
            languagesDiv.innerHTML = '';
            const defaultLang = langs.includes('en') ? 'en' : langs[0];
            langs.forEach(code => {
                const id = `lang-${code}`;
                const label = document.createElement('label');
                label.setAttribute('for', id);
                label.textContent = languageNameFromCode(code);

                const input = document.createElement('input');
                input.type = 'radio';
                input.name = 'lang';
                input.id = id;
                input.value = code;
                if(code === defaultLang){
                    input.checked = true;
                }
                languagesDiv.appendChild(label);
                languagesDiv.appendChild(input);
                languagesDiv.appendChild(document.createElement('br'));
            });
        }catch(err){
            console.warn('Failed to load languages from API, using static list.', err);
        }
    }

    /**
     * Best-effort mapping from ISO code to readable label.
     * Falls back to uppercased code if unknown.
     */
    function languageNameFromCode(code){
        const map = {
            en: 'English', fr: 'French', de: 'Deutsch', es: 'Spanish', it: 'Italian',
            zh: 'Chinese', ja: 'Japanese', ru: 'Russian', pt: 'Portuguese', nl: 'Dutch',
            sv: 'Swedish', no: 'Norwegian', da: 'Danish', fi: 'Finnish', pl: 'Polish',
            tr: 'Turkish', ar: 'Arabic', he: 'Hebrew', cs: 'Czech', sk: 'Slovak',
            hu: 'Hungarian', ro: 'Romanian', el: 'Greek', ko: 'Korean', th: 'Thai'
        };
        return map[code] || code.toUpperCase();
    }
}

"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.moreAdventures = exports.open_index_dropdown = exports.open_index_pane = exports.emptyEditor = exports.goToLevel = exports.triggerAutomaticSave = exports.closeContainingModal = exports.downloadSlides = exports.show_editor = exports.hide_editor = exports.select_profile_image = exports.change_language = exports.toggle_blur_code = exports.toggle_keyword_language = exports.tryCatchErrorBox = exports.getForTeacherTable = exports.saveForTeacherTable = exports.modalStepOne = exports.confetti_cannon = exports.getEditorContents = exports.get_active_and_trimmed_code = exports.toggleSpeakMute = exports.runPythonProgram = exports.copy_to_clipboard = exports.report_program = exports.unsubmit_program = exports.submit_program = exports.set_favourite_program = exports.delete_program = exports.viewProgramLink = exports.tryPaletteCode = exports.saveMachineFiles = exports.runit = exports.stopit = exports.getHighlighter = exports.initializeHighlightedCodeBlocks = exports.initializeViewProgramPage = exports.initializeCodePage = exports.initializeApp = exports.theKeywordLanguage = exports.theLanguage = exports.theLevel = exports.theLocalSaveWarning = exports.theGlobalSourcemap = exports.theModalEditor = exports.theGlobalEditor = exports.theGlobalDebugger = void 0;
const client_messages_1 = require("./client-messages");
const modal_1 = require("./modal");
const jszip_1 = __importDefault(require("jszip"));
const Tone = __importStar(require("tone"));
const tabs_1 = require("./tabs");
const pythonPrefixes_1 = require("./pythonPrefixes");
const types_1 = require("./types");
const on_element_becomes_visible_1 = require("./browser-helpers/on-element-becomes-visible");
const debugging_1 = require("./debugging");
const local_1 = require("./local");
const auth_1 = require("./auth");
const comm_1 = require("./comm");
const local_save_warning_1 = require("./local-save-warning");
const editor_1 = require("./editor");
const debugging_2 = require("./debugging");
const cm_editor_1 = require("./cm-editor");
const user_activity_1 = require("./user-activity");
const index_tabs_1 = require("./index-tabs");
exports.theLocalSaveWarning = new local_save_warning_1.LocalSaveWarning();
const editorCreator = new cm_editor_1.HedyCodeMirrorEditorCreator();
let last_code;
/**
 * Represents whether there's an open 'ask' prompt
 */
let askPromptOpen = false;
/**
 * Represents whether there's an open 'sleeping' prompt
 */
let sleepRunning = false;
// Many bits of code all over this file need this information globally.
// Not great but it'll do for now until we refactor this file some more.
let theAdventures = {};
exports.theLevel = 0;
exports.theLanguage = '';
exports.theKeywordLanguage = 'en';
let theStaticRoot = '';
let currentTab;
let theUserIsLoggedIn;
//create a synth and connect it to the main output (your speakers)
const synth = new Tone.Synth({
    envelope: {
        attack: 0.005, // Very quick attack
        decay: 0.1, // Short decay
        sustain: 0.8, // Hold most of the note
        release: 0.05 // Quick release so notes don't bleed
    }
}).toDestination();
// Track when the next note can be played in Tone.js timeline
let nextNoteTime = 0;
const slides_template = `
<!DOCTYPE html>
<html class="sl-root decks export offline loaded">

<head>
	<meta name="viewport"
		content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, minimal-ui">
	<meta charset="utf-8">
	<meta http-equiv="X-UA-Compatible" content="IE=edge,chrome=1">
	<title>Slides Level - 1</title>
	<link rel="stylesheet" type="text/css" href="lib/offline-v2.css">
</head>

<body class="reveal-viewport theme-font-montserrat theme-color-white-blue">
	<div class="reveal">
		<div class="slides">
			{replace}
		</div>
	</div>

	<!-- Initialize the presentation -->
	<script>
		Reveal.initialize({
			width: 960,
			height: 700,
			margin: 0.05,


			hash: true,
			controls: true,
			progress: true,
			mouseWheel: false,
			showNotes: false,
			slideNumber: false,
			fragmentInURL: true,

			autoSlide: 0,
			autoSlideStoppable: true,

			autoAnimateMatcher: SL.deck.AutoAnimate.matcher,

			center: false,
			shuffle: false,
			loop: false,
			rtl: false,
			navigationMode: "default",

			transition: "slide",
			backgroundTransition: "slide",

			highlight: {
				escapeHTML: false
			},

			plugins: [RevealZoom, RevealNotes, RevealMarkdown, RevealHighlight]
		});
	</script>
</body>
</html>
`;
/**
 * Initialize "global" parts of the main app
 */
function initializeApp(options) {
    var _a;
    exports.theLevel = options.level;
    exports.theKeywordLanguage = options.keywordLanguage;
    theStaticRoot = (_a = options.staticRoot) !== null && _a !== void 0 ? _a : '';
    // When we are in Alpha or in dev the static root already points to an internal directory
    theStaticRoot = theStaticRoot === '/' ? '' : theStaticRoot;
    initializeCopyToClipboard();
    // Close the dropdown menu if the user clicks outside of it
    $(document).on("click", function (event) {
        // The following is not needed anymore, but it saves the next for loop if the click is not for dropdown.
        if (!$(event.target).closest(".dropdown").length) {
            $('.dropdown_menu').slideUp("medium");
            $('.cheatsheet_menu').slideUp("medium");
            return;
        }
        const allDropdowns = $('.dropdown_menu');
        for (const dd of allDropdowns) {
            // find the closest dropdown button (element) that initiated the event
            const c = $(dd).closest('.dropdown')[0];
            // if the click event target is not within or close to the container, slide up the dropdown menu
            if (!$(event.target).closest(c).length) {
                $(dd).slideUp('fast');
            }
        }
    });
    $('#search_language').on('keyup', function () {
        let search_query = $('#search_language').val().toLowerCase();
        $('.language').each(function () {
            let languageName = $(this).html().toLowerCase();
            let englishName = $(this).attr('data-english');
            if (englishName !== undefined && (languageName.includes(search_query) || englishName.toLowerCase().includes(search_query))) {
                $(this).show();
            }
            else {
                $(this).hide();
                $('#add_language_btn').show();
            }
        });
    });
    // All input elements with data-autosubmit="true" automatically submit their enclosing form
    $('*[data-autosubmit="true"]').on('change', (ev) => {
        $(ev.target).closest('form').trigger('submit');
    });
    (0, auth_1.initializeLoginLinks)();
    (0, user_activity_1.initializeActivity)();
}
exports.initializeApp = initializeApp;
/**
 * Initialize the actual code page
 */
function initializeCodePage(options) {
    var _a, _b, _c;
    theUserIsLoggedIn = !!options.current_user_name;
    if (theUserIsLoggedIn) {
        exports.theLocalSaveWarning.setLoggedIn();
    }
    // Once the page is loaded, we can confindetly show the adventure name
    // and thus the dash next to it
    (_a = document.getElementById('level_separator')) === null || _a === void 0 ? void 0 : _a.classList.remove('hidden');
    for (const el of document.querySelectorAll('*[data-loading]')) {
        el.removeAttribute('data-loading');
        el.removeAttribute('disabled');
    }
    // Event listener to close the adventures dropdown when you click outside of it
    document.addEventListener('click', (ev) => {
        var _a;
        const target = ev.target;
        const parent = document.getElementById('level_adventure_title');
        const moreAdventuresButton = document.getElementById('more_adventures');
        if ((parent === null || parent === void 0 ? void 0 : parent.contains(target)) || (moreAdventuresButton === null || moreAdventuresButton === void 0 ? void 0 : moreAdventuresButton.contains(target))) {
            return;
        }
        if ($('#dropdown-level:visible').length) {
            $('#dropdown-level').slideToggle('medium');
            (_a = document.getElementById('dropdown_index_arrow')) === null || _a === void 0 ? void 0 : _a.classList.toggle('rotate-180');
        }
    });
    theAdventures = Object.fromEntries(((_b = options.adventures) !== null && _b !== void 0 ? _b : []).map(a => [a.short_name, a]));
    // theLevel will already have been set during initializeApp
    if (exports.theLevel != options.level) {
        throw new Error(`initializeApp set level to ${JSON.stringify(exports.theLevel)} but initializeCodePage sets it to ${JSON.stringify(options.level)}`);
    }
    exports.theLanguage = options.lang;
    // *** EDITOR SETUP ***
    const $editor = $('#editor');
    if ($editor.length) {
        const dir = $('body').attr('dir');
        exports.theGlobalEditor = editorCreator.initializeEditorWithGutter($editor, editor_1.EditorType.MAIN, dir);
        attachMainEditorEvents(exports.theGlobalEditor);
        (0, debugging_1.initializeDebugger)({
            editor: exports.theGlobalEditor,
            level: exports.theLevel,
            language: exports.theLanguage,
            keywordLanguage: exports.theKeywordLanguage,
        });
    }
    const anchor = window.location.hash.substring(1);
    const validAnchor = [...Object.keys(theAdventures)].includes(anchor) ? anchor : undefined;
    let tabs;
    const isViewAdventure = options.page == 'view_adventure';
    // TODO: this still uses the old code. Once we reach the section for adventures, we'll refactor it
    if (isViewAdventure) {
        tabs = new tabs_1.Tabs({
            // If we're opening an adventure from the beginning (either through a link to /hedy/adventures or through a saved program for an adventure), we click on the relevant tab.
            // We click on `level` to load a program associated with level, if any.
            initialTab: validAnchor !== null && validAnchor !== void 0 ? validAnchor : options.initial_tab,
        });
    }
    else {
        tabs = new index_tabs_1.IndexTabs({
            // If we're opening an adventure from the beginning (either through a link to /hedy/adventures or through a saved program for an adventure), we click on the relevant tab.
            // We click on `level` to load a program associated with level, if any.
            initialTab: validAnchor !== null && validAnchor !== void 0 ? validAnchor : options.initial_tab,
            level: options.level
        });
    }
    tabs.on('beforeSwitch', () => {
        // If there are unsaved changes, we warn the user before changing tabs.
        saveIfNecessary();
    });
    tabs.on('afterSwitch', (ev) => {
        currentTab = ev.newTab;
        const adventure = theAdventures[currentTab];
        if (!options.suppress_save_and_load) {
            // Load initial code from local storage, if available
            const programFromLs = (0, local_1.localLoad)(currentTabLsKey());
            // if we are in raw (used in slides) we don't want to load from local storage, we always want to show startcode
            if (programFromLs && adventure) {
                adventure.editor_contents = programFromLs.code;
                adventure.save_name = programFromLs.saveName;
                adventure.save_info = 'local-storage';
            }
        }
        reconfigurePageBasedOnTab();
        (0, on_element_becomes_visible_1.checkNow)();
        exports.theLocalSaveWarning.switchTab();
    });
    initializeSpeech();
    // Share/hand in modals
    $('#share_program_button').on('click', () => $('#share_modal').show());
    $('#hand_in_button').on('click', () => $('#hand_in_modal').show());
    initializeShareProgramButtons();
    initializeHandInButton();
    if (options.suppress_save_and_load) {
        disableAutomaticSaving();
    }
    // Save if user navigates away
    window.addEventListener('beforeunload', () => saveIfNecessary(), { capture: true });
    // Save if program name is changed
    $('#program_name').on('blur', () => saveIfNecessary());
    // Scroll to this level in the adventures side pane
    (_c = document.getElementById(`level_${options.level}_header`)) === null || _c === void 0 ? void 0 : _c.scrollIntoView({ block: 'center' });
}
exports.initializeCodePage = initializeCodePage;
function attachMainEditorEvents(editor) {
    editor.on('change', () => {
        exports.theLocalSaveWarning.setProgramLength(exports.theGlobalEditor.contents.split('\n').length);
    });
    // If prompt is shown and user enters text in the editor, hide the prompt.
    editor.on('change', function () {
        if (askPromptOpen) {
            stopit();
            exports.theGlobalEditor.focus(); // Make sure the editor has focus, so we can continue typing
        }
        if ($('#ask_modal').is(':visible'))
            $('#inline_modal').hide();
        askPromptOpen = false;
        $('#runit').css('background-color', '');
        exports.theGlobalEditor.clearErrors();
        exports.theGlobalEditor.clearIncorrectLines();
        //removing the debugging state when loading in the editor
        (0, debugging_2.stopDebug)();
    });
    editor.on('click', (event) => {
        editor.skipFaultyHandler(event);
    });
    // *** KEYBOARD SHORTCUTS ***
    let altPressed;
    // alt is 18, enter is 13
    window.addEventListener('keydown', function (ev) {
        const keyCode = ev.keyCode;
        if (keyCode === 18) {
            altPressed = true;
            return;
        }
        if (keyCode === 13 && altPressed) {
            if (!exports.theLevel || !exports.theLanguage) {
                throw new Error('Oh no');
            }
            runit(exports.theLevel, exports.theLanguage, false, "", "run", function () {
                $('#output').focus();
            });
        }
        // We don't use jquery because it doesn't return true for this equality check.
        if (keyCode === 37 && document.activeElement === document.getElementById('output')) {
            exports.theGlobalEditor.focus();
            exports.theGlobalEditor.moveCursorToEndOfFile();
        }
    });
    window.addEventListener('keyup', function (ev) {
        triggerAutomaticSave();
        const keyCode = ev.keyCode;
        if (keyCode === 18) {
            altPressed = false;
            return;
        }
    });
}
function initializeViewProgramPage(options) {
    exports.theLevel = options.level;
    exports.theLanguage = options.lang;
    // We need to enable the main editor for the program page as well
    const dir = $('body').attr('dir');
    exports.theGlobalEditor = editorCreator.initializeEditorWithGutter($('#editor'), editor_1.EditorType.MAIN, dir);
    attachMainEditorEvents(exports.theGlobalEditor);
    exports.theGlobalEditor.contents = options.code;
    for (const el of document.querySelectorAll('*[data-loading]')) {
        el.removeAttribute('data-loading');
        el.removeAttribute('disabled');
    }
    (0, debugging_1.initializeDebugger)({
        editor: exports.theGlobalEditor,
        level: exports.theLevel,
        language: exports.theLanguage,
        keywordLanguage: exports.theKeywordLanguage,
    });
}
exports.initializeViewProgramPage = initializeViewProgramPage;
function initializeHighlightedCodeBlocks(where, initializeAll) {
    const dir = $("body").attr("dir");
    // Any code blocks we find inside 'turn-pre-into-ace' get turned into
    // read-only editors (for syntax highlighting)
    for (const container of $(where).find('.turn-pre-into-ace').get()) {
        for (const preview of $(container).find('pre').get()) {
            $(preview)
                .addClass('relative text-lg rounded overflow-x-hidden')
                // We set the language of the editor to the current keyword_language -> needed when copying to main editor
                .attr('data-lang', exports.theKeywordLanguage);
            // If the request comes from HTMX initialize all directly
            if (initializeAll) {
                convertPreviewToEditor(preview, container, dir);
            }
            else {
                // Only turn into an editor if the editor scrolls into view
                // Otherwise, the teacher manual Frequent Mistakes page is SUPER SLOW to load.
                (0, on_element_becomes_visible_1.onElementBecomesVisible)(preview, () => {
                    convertPreviewToEditor(preview, container, dir);
                });
            }
        }
    }
}
exports.initializeHighlightedCodeBlocks = initializeHighlightedCodeBlocks;
function convertPreviewToEditor(preview, container, dir) {
    var _a, _b, _c;
    const codeNode = preview.querySelector('code');
    let code;
    // In case it has a child <code> node
    if (codeNode) {
        codeNode.hidden = true;
        code = codeNode.innerText;
    }
    else {
        code = preview.textContent || "";
        preview.textContent = "";
    }
    // Create this example editor
    const exampleEditor = editorCreator.initializeReadOnlyEditor(preview, dir);
    // Strip trailing newline, it renders better
    exampleEditor.contents = code;
    exampleEditor.contents = exampleEditor.contents.trimEnd();
    // And add an overlay button to the editor if requested via a show-copy-button class, either
    // on the <pre> itself OR on the element that has the '.turn-pre-into-ace' class.
    if ($(preview).hasClass('show-copy-button') || $(container).hasClass('show-copy-button')) {
        const adventure = (_a = container.closest('[data-tabtarget]')) === null || _a === void 0 ? void 0 : _a.getAttribute('data-tabtarget');
        const buttonContainer = $('<div>').addClass('absolute ltr:right-0 rtl:left-0 top-0 mx-1 mt-1').appendTo(preview);
        let symbol = "⇥";
        if (dir === "rtl") {
            symbol = "⇤";
        }
        $('<button>').css({ fontFamily: 'sans-serif' }).addClass('yellow-btn').attr('data-cy', `paste_example_code_${adventure}`).text(symbol).appendTo(buttonContainer).click(function () {
            if (!(exports.theGlobalEditor === null || exports.theGlobalEditor === void 0 ? void 0 : exports.theGlobalEditor.isReadOnly)) {
                exports.theGlobalEditor.contents = exampleEditor.contents + '\n';
            }
            update_view("main_editor_keyword_selector", $(preview).attr('data-lang'));
            stopit();
            clearOutput();
        });
    }
    // Try to find the level for this code block. We first look at the 'level'
    // attribute on the <pre> element itself.  This is to preserve legacy
    // behavior, I'm not sure where this is still used. The modern way is to look
    // for 'data-level' attributes on the element itself and any containing element.
    // Same for 'lang' and 'data-lang'.
    const levelStr = (_b = $(preview).attr('level')) !== null && _b !== void 0 ? _b : $(preview).closest('[data-level]').attr('data-level');
    const kwlang = (_c = $(preview).attr('lang')) !== null && _c !== void 0 ? _c : $(preview).closest('[data-kwlang]').attr('data-kwlang');
    if (levelStr) {
        const level = parseInt(levelStr, 10);
        exampleEditor.setHighlighterForLevel(level, kwlang !== null && kwlang !== void 0 ? kwlang : 'en');
    }
}
function getHighlighter(level) {
    return `ace/mode/level${level}`;
}
exports.getHighlighter = getHighlighter;
function stopit() {
    // We bucket-fix stop the current program by setting the run limit to 1ms
    Sk.execLimit = 1;
    clearTimeouts();
    $('#stopit').hide();
    $('#runit').show();
    $('#ask_modal').hide();
    document.onkeydown = null;
    $('#keybinding_modal').hide();
    $('#sleep_modal').hide();
    if (sleepRunning) {
        sleepRunning = false;
    }
    askPromptOpen = false;
}
exports.stopit = stopit;
function clearOutput() {
    const outputDiv = $('#output');
    //Saving the variable button because sk will overwrite the output div
    const variableButton = outputDiv.find('#variable_button');
    const variables = outputDiv.find('#variables');
    outputDiv.empty();
    outputDiv.addClass("overflow-auto");
    outputDiv.append(variableButton);
    outputDiv.append(variables);
    modal_1.error.hide();
    modal_1.success.hide();
    // Clear the user created buttons.
    const buttonsDiv = $('#dynamic_buttons');
    buttonsDiv.empty();
    buttonsDiv.hide();
}
function runit(level, lang, raw, disabled_prompt, run_type, cb) {
    return __awaiter(this, void 0, void 0, function* () {
        // Copy 'currentTab' into a variable, so that our event handlers don't mess up
        // if the user changes tabs while we're waiting for a response
        const adventureName = currentTab;
        if (askPromptOpen) {
            // If there is no message -> don't show a prompt
            if (disabled_prompt) {
                return modal_1.modal.notifyError(disabled_prompt);
            }
            return;
        }
        exports.theLocalSaveWarning.clickRun();
        // We set the run limit to 1ms -> make sure that the previous programs stops (if there is any)
        Sk.execLimit = 1;
        $('#runit').hide();
        $('#stopit').show();
        $('#save_files_container').hide();
        if (run_type !== 'continue') {
            clearOutput();
        }
        try {
            var editor = exports.theGlobalEditor;
            var code = "";
            code = get_active_and_trimmed_code();
            if (code.length == 0) {
                editor.clearErrors();
                stopit();
                return;
            }
            editor.clearErrors();
            removeBulb();
            // console.log('Original program:\n', code);
            const adventure = theAdventures[adventureName];
            let program_data;
            if (run_type === 'run' || run_type === 'debug') {
                try {
                    cancelPendingAutomaticSave();
                    let data = {
                        level: `${level}`,
                        code: code,
                        lang: lang,
                        skip_faulty: false,
                        is_debug: run_type === 'debug',
                        read_aloud: !!$('#speak_dropdown').val(),
                        adventure_name: adventureName,
                        short_name: adventure ? adventure.short_name : undefined,
                        raw: raw,
                        // Save under an existing id if this field is set
                        program_id: (0, types_1.isServerSaveInfo)(adventure === null || adventure === void 0 ? void 0 : adventure.save_info) ? adventure.save_info.id : undefined,
                        save_name: saveNameFromInput(),
                    };
                    let response = yield (0, comm_1.postJson)('/parse', data);
                    program_data = response;
                    console.log('Response', response);
                    if (response.Warning && $('#editor').is(":visible")) {
                        //storeFixedCode(response, level);
                        modal_1.error.showWarning(response.Warning);
                    }
                    if (adventure && response.save_info) {
                        adventure.save_info = response.save_info;
                        adventure.editor_contents = code;
                    }
                    if (response.Error) {
                        modal_1.error.show("", response.Error);
                        if (response.Location && response.Location[0] != "?") {
                            //storeFixedCode(response, level);
                            // Location can be either [row, col] or just [row].
                            exports.theGlobalEditor.highlightError(response.Location[0], response.Location[1]);
                        }
                        $('#stopit').hide();
                        $('#runit').show();
                        return;
                    }
                }
                catch (e) {
                    console.error(e);
                    if (e.internetError) {
                        modal_1.error.show(client_messages_1.ClientMessages['Connection_error'], client_messages_1.ClientMessages['CheckInternet']);
                    }
                    else {
                        modal_1.error.show(client_messages_1.ClientMessages['Other_error'], client_messages_1.ClientMessages['ServerError']);
                    }
                }
            }
            else {
                program_data = exports.theGlobalDebugger.get_program_data();
            }
            runPythonProgram(program_data.Code, program_data.source_map, program_data.has_turtle, program_data.has_pressed, program_data.has_sleep, program_data.has_clear, program_data.has_music, program_data.Warning, program_data.variables, program_data.is_modified, cb, run_type).catch(function (err) {
                // The err is null if we don't understand it -> don't show anything
                if (err != null) {
                    modal_1.error.show(client_messages_1.ClientMessages['Execute_error'], err.message);
                    reportClientError(level, code, err.message);
                }
            });
        }
        catch (e) {
            modal_1.modal.notifyError(e.responseText);
        }
    });
}
exports.runit = runit;
function saveMachineFiles() {
    return __awaiter(this, void 0, void 0, function* () {
        const response = yield (0, comm_1.postJson)('/generate_machine_files', {
            level: exports.theLevel,
            code: get_active_and_trimmed_code(),
            lang: exports.theLanguage,
        });
        if (response.filename) {
            // Download the file
            window.location.replace('/download_machine_files/' + response.filename);
        }
    });
}
exports.saveMachineFiles = saveMachineFiles;
function removeBulb() {
    const repair_button = $('#repair_button');
    repair_button.hide();
}
/**
 * Called when the user clicks the "Try" button in one of the palette buttons
 */
function tryPaletteCode(exampleCode) {
    if (exports.theGlobalEditor === null || exports.theGlobalEditor === void 0 ? void 0 : exports.theGlobalEditor.isReadOnly) {
        return;
    }
    const lines = exports.theGlobalEditor.contents.split('\n');
    if (lines[lines.length - 1] !== '') {
        exports.theGlobalEditor.contents += '\n' + exampleCode;
    }
    else {
        exports.theGlobalEditor.contents += exampleCode;
    }
}
exports.tryPaletteCode = tryPaletteCode;
function viewProgramLink(programId) {
    return window.location.origin + '/hedy/' + programId + '/view';
}
exports.viewProgramLink = viewProgramLink;
function updateProgramCount() {
    const programCountDiv = $('#program_count');
    const countText = programCountDiv.text();
    const regex = /(\d+)/;
    const match = countText.match(regex);
    if (match && match.length > 0) {
        const currentCount = parseInt(match[0]);
        const newCount = currentCount - 1;
        const newText = countText.replace(regex, newCount.toString());
        programCountDiv.text(newText);
    }
}
function updateSelectOptions(selectName) {
    let optionsArray = [];
    const select = $(`select[name='${selectName}']`);
    // grabs all the levels and names from the remaining adventures
    $(`[id="program_${selectName}"]`).each(function () {
        const text = $(this).text().trim();
        if (selectName == 'level') {
            const number = text.match(/\d+/);
            if (number && !optionsArray.includes(number[0])) {
                optionsArray.push(number[0]);
            }
        }
        else if (!optionsArray.includes(text)) {
            optionsArray.push(text);
        }
    });
    if (selectName == 'level') {
        optionsArray.sort();
    }
    // grabs the -- level -- or -- adventure -- from the options
    const firstOption = select.find('option:first').text().trim();
    optionsArray.unshift(firstOption);
    select.empty();
    optionsArray.forEach(optionText => {
        const option = $('<option></option>').text(optionText);
        select.append(option);
    });
}
function delete_program(id, prompt) {
    return __awaiter(this, void 0, void 0, function* () {
        yield modal_1.modal.confirmP(prompt);
        yield (0, modal_1.tryCatchPopup)(() => __awaiter(this, void 0, void 0, function* () {
            $('#program_' + id).remove();
            // only shows the remaining levels and programs in the options
            updateSelectOptions('level');
            updateSelectOptions('adventure');
            // this function decreases the total programs saved
            updateProgramCount();
            const response = yield (0, comm_1.postJson)('/programs/delete', { id });
            // issue request on the Bar component.
            modal_1.modal.notifySuccess(response.message);
        }));
    });
}
exports.delete_program = delete_program;
function set_favourite(id, set) {
    $('.favourite_program_container').removeClass('text-yellow-400');
    $('.favourite_program_container').addClass('text-white');
    $('.favourite_program_container').attr("data-starred", "false");
    if (set) {
        $('#favourite_program_container_' + id).removeClass('text-white');
        $('#favourite_program_container_' + id).addClass('text-yellow-400');
    }
    $('#favourite_program_container_' + id).attr("data-starred", JSON.stringify(set));
}
function set_favourite_program(id, promptSet, promptUnset) {
    var _a;
    return __awaiter(this, void 0, void 0, function* () {
        let set = JSON.parse(((_a = $('#favourite_program_container_' + id).attr("data-starred")) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || "");
        yield modal_1.modal.confirmP(set ? promptUnset : promptSet);
        yield (0, modal_1.tryCatchPopup)(() => __awaiter(this, void 0, void 0, function* () {
            const response = yield (0, comm_1.postJson)('/programs/set_favourite', { id, set: !set });
            // TODO: response with 200, assumed.
            set_favourite(id, !set);
            modal_1.modal.notifySuccess(response.message);
        }));
    });
}
exports.set_favourite_program = set_favourite_program;
function change_to_submitted(id) {
    // Index is a front-end unique given to each program container and children
    // This value enables us to remove, hide or show specific element without connecting to the server (again)
    $('#non_submitted_button_container_' + id).remove();
    $('#submitted_button_container_' + id).show();
    $('#submitted_header_' + id).show();
    $('#program_' + id).removeClass("border-orange-400");
    $('#program_' + id).addClass("border-gray-400 bg-gray-400");
}
function submit_program(id) {
    (0, modal_1.tryCatchPopup)(() => __awaiter(this, void 0, void 0, function* () {
        yield (0, comm_1.postJson)('/programs/submit', { id });
        change_to_submitted(id);
    }));
}
exports.submit_program = submit_program;
function change_to_unsubmitted() {
    $('#unsubmit-program-button').hide();
    $('#submitted-program-title').hide();
    $('#submitted-program-details').hide();
}
function unsubmit_program(id, prompt) {
    return __awaiter(this, void 0, void 0, function* () {
        yield modal_1.modal.confirmP(prompt);
        (0, modal_1.tryCatchPopup)(() => __awaiter(this, void 0, void 0, function* () {
            const response = yield (0, comm_1.postJson)('/programs/unsubmit', { id });
            modal_1.modal.notifySuccess(response.message);
            change_to_unsubmitted();
        }));
    });
}
exports.unsubmit_program = unsubmit_program;
function report_program(prompt, id) {
    (0, modal_1.tryCatchPopup)(() => __awaiter(this, void 0, void 0, function* () {
        yield modal_1.modal.confirmP(prompt);
        const response = yield (0, comm_1.postJson)('/programs/report', { id });
        modal_1.modal.notifySuccess(response.message);
    }));
}
exports.report_program = report_program;
function copy_to_clipboard(string, prompt) {
    var _a, _b;
    // https://hackernoon.com/copying-text-to-clipboard-with-javascript-df4d4988697f
    var el = document.createElement('textarea');
    el.value = string;
    el.setAttribute('readonly', '');
    el.style.position = 'absolute';
    el.style.left = '-9999px';
    document.body.appendChild(el);
    const selection = document.getSelection();
    const originalSelection = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : undefined;
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    if (originalSelection) {
        (_a = document.getSelection()) === null || _a === void 0 ? void 0 : _a.removeAllRanges();
        (_b = document.getSelection()) === null || _b === void 0 ? void 0 : _b.addRange(originalSelection);
    }
    // Hide all modals to make sure the copy clipboard modal is hidden as well -> show alert() with feedback
    modal_1.modal.hide();
    modal_1.modal.notifySuccess(prompt, 3000);
}
exports.copy_to_clipboard = copy_to_clipboard;
/**
 * Do a POST with the error to the server so we can log it
 */
function reportClientError(level, code, client_error) {
    (0, comm_1.postNoResponse)('/report_error', {
        level: `${level}`,
        code: code,
        page: window.location.href,
        client_error: client_error,
    });
}
window.onerror = function reportClientException(message, source, line_number, column_number, error) {
    (0, comm_1.postNoResponse)('/client_exception', {
        message: message,
        source: source,
        line_number: line_number,
        column_number: column_number,
        error: error,
        url: window.location.href,
        user_agent: navigator.userAgent,
    });
};
function runPythonProgram(code, sourceMap, hasTurtle, hasPressed, hasSleep, hasClear, hasMusic, hasWarnings, variables, isModified, cb, run_type) {
    let outputDiv = $('#output');
    let skip_faulty_found_errors = false;
    let warning_box_shown = false;
    if (sourceMap) {
        exports.theGlobalSourcemap = sourceMap;
        // We loop through the mappings and underline a mapping if it contains an error
        for (const index in sourceMap) {
            const map = sourceMap[index];
            const range = {
                startLine: map.hedy_range.from_line,
                startColumn: map.hedy_range.from_column,
                endLine: map.hedy_range.to_line,
                endColumn: map.hedy_range.to_column
            };
            if (map.error != null) {
                skip_faulty_found_errors = true;
                exports.theGlobalEditor.setIncorrectLine(range, Number(index));
            }
            // Only show the warning box for the first error shown
            if (skip_faulty_found_errors && !warning_box_shown) {
                modal_1.error.showFadingWarning(client_messages_1.ClientMessages['Errors_found']);
                warning_box_shown = true;
            }
        }
    }
    let skulptExternalLibraries = {
        './extensions.js': {
            path: theStaticRoot + "/vendor/skulpt-stdlib-extensions.js",
        },
    };
    Sk.pre = "output";
    const turtleConfig = (Sk.TurtleGraphics || (Sk.TurtleGraphics = {}));
    turtleConfig.target = 'turtlecanvas';
    // If the adventures are not shown  -> increase height of turtleConfig
    if ($('#adventures_tab').is(":hidden")) {
        turtleConfig.height = 600;
        turtleConfig.worldHeight = 600;
    }
    else if ($('#turtlecanvas').attr("raw") == 'yes') {
        turtleConfig.height = 150;
        turtleConfig.worldHeight = 250;
    }
    else {
        turtleConfig.height = 250;
        turtleConfig.worldHeight = 250;
    }
    // Always set the width to output panel width -> match the UI
    turtleConfig.width = outputDiv.width();
    turtleConfig.worldWidth = outputDiv.width();
    let code_prefix = pythonPrefixes_1.normal_prefix;
    if (!hasTurtle) {
        // There might still be a visible turtle panel. If the new program does not use the Turtle,
        // remove it (by clearing the '#turtlecanvas' div)
        $('#turtlecanvas').empty();
    }
    if (hasTurtle) {
        code_prefix += pythonPrefixes_1.turtle_prefix;
        $('#turtlecanvas').show();
    }
    if (hasPressed) {
        code_prefix += pythonPrefixes_1.pressed_prefix;
    }
    if (hasMusic) {
        code_prefix += pythonPrefixes_1.music_prefix;
        $('#turtlecanvas').show();
    }
    if (hasSleep && exports.theLevel < 7) {
        function executeWithDelay(index) {
            return new Promise((resolve, reject) => {
                if (index >= hasSleep.length) {
                    resolve(reject);
                    return;
                }
                const sleepTime = hasSleep[index];
                if (sleepTime) {
                    $('#sleep_modal').show();
                    sleepRunning = true;
                    setTimeout(() => {
                        $('#sleep_modal').hide();
                        sleepRunning = false;
                        setTimeout(() => {
                            resolve(reject);
                        }, 100);
                    }, (sleepTime * 1000) - 100);
                }
                else {
                    setTimeout(() => {
                        resolve(reject);
                    }, 100);
                }
            });
        }
        function executeAllDelays() {
            return __awaiter(this, void 0, void 0, function* () {
                for (let i = 0; i < hasSleep.length; i++) {
                    yield executeWithDelay(i);
                }
            });
        }
        executeAllDelays();
    }
    code = code_prefix + code;
    // Reset the note timeline when starting a new program
    nextNoteTime = Tone.now();
    Sk.builtins.play = new Sk.builtin.func((noteArg, durationArg) => {
        const note_name = noteArg.v;
        const duration = durationArg ? durationArg.v : "4n";
        // Convert Tone.js duration to seconds for scheduling
        const durationSeconds = {
            "1n": 2.0, // whole note = 2 seconds
            "2n": 1.0, // half note = 1 second
            "4n": 0.5, // quarter note = 0.5 seconds
            "8n": 0.25, // eighth note = 0.25 seconds
            "16n": 0.125 // sixteenth note = 0.125 seconds
        };
        const noteDuration = durationSeconds[duration] || 0.5;
        // Schedule the note at the next available time in Tone.js timeline
        const now = Tone.now();
        const startTime = Math.max(now, nextNoteTime);
        synth.triggerAttackRelease(note_name, duration, startTime);
        // Update next available time (add tiny gap for separation)
        nextNoteTime = startTime + noteDuration + 0.02;
    });
    if (run_type === "run") {
        $('#variable_list').empty();
        (0, debugging_1.toggleVariableView)();
        Sk.configure({
            output: outf,
            read: builtinRead,
            inputfun: inputFromInlineModal,
            inputfunTakesPrompt: true,
            setTimeout: timeout,
            __future__: Sk.python3,
            timeoutMsg: function () {
                // If the timeout is 1 this is due to us stopping the program: don't show "too long" warning
                $('#stopit').hide();
                $('#runit').show();
                $('#runit').show();
                if (Sk.execLimit != 1) {
                    return client_messages_1.ClientMessages['Program_too_long'];
                }
                else {
                    return null;
                }
            },
            // We want to make the timeout function a bit more sophisticated that simply setting a value
            // In levels 1-6 users are unable to create loops and programs with a lot of lines are caught server-sided
            // So: a very large limit in these levels, keep the limit on other ones.
            execLimit: (function () {
                const level = exports.theLevel;
                if (hasTurtle || hasPressed || hasMusic) {
                    // We don't want a timeout when using the turtle, if_pressed or music -> just set one for 10 minutes
                    return (6000000);
                }
                if (level < 7) {
                    // Also on a level < 7 (as we don't support loops yet), a timeout is redundant -> just set one for 5 minutes
                    return (3000000);
                }
                // Set a time-out of either 30 seconds when having a sleep and 10 seconds when not
                return ((hasSleep) ? 30000 : 10000);
            })()
        });
        const currentProgram = Number(sessionStorage.getItem('currentProgram') || 0) + 1;
        sessionStorage.setItem('currentProgram', currentProgram.toString());
        return Sk.misceval.asyncToPromise(() => Sk.importMainWithBody("<stdin>", false, code, true), {
            "*": () => {
                // We don't do anything here...
            }
        }, currentProgram).then(function (_mod) {
            console.log('Program executed');
            const pythonVariables = Sk.globals;
            (0, debugging_1.load_variables)(pythonVariables);
            $('#stopit').hide();
            $('#runit').show();
            document.onkeydown = null;
            $('#keybinding_modal').hide();
            if (hasTurtle) {
                $('#save_files_container').show();
            }
            // Check if the program was correct but the output window is empty: Return a warning
            if ((!hasClear) && $('#output').is(':empty') && $('#turtlecanvas').is(':empty') && !hasMusic) {
                modal_1.error.showWarning(client_messages_1.ClientMessages['Empty_output']);
                return;
            }
            if (!hasWarnings && code !== last_code) {
                showSuccessMessage(isModified);
                last_code = code;
            }
            if (cb)
                cb();
        }).catch(function (err) {
            const errorMessage = errorMessageFromSkulptError(err) || null;
            if (!errorMessage) {
                throw null;
            }
            throw new Error(errorMessage);
        });
    }
    else if (run_type === "debug") {
        exports.theGlobalDebugger = new Sk.Debugger('<stdin>', debugging_1.incrementDebugLine, debugging_2.stopDebug);
        exports.theGlobalSourcemap = sourceMap;
        Sk.configure({
            output: outf,
            read: builtinRead,
            inputfun: inputFromInlineModal,
            inputfunTakesPrompt: true,
            __future__: Sk.python3,
            debugging: true,
            breakpoints: exports.theGlobalDebugger.check_breakpoints.bind(exports.theGlobalDebugger),
            execLimit: null
        });
        let lines = code.split('\n');
        for (let i = 0; i < lines.length; i++) {
            // lines with dummy variable name are not meant to be shown to the user, skip them.
            if (lines[i].includes("# __BREAKPOINT__") && !lines[i].includes('x__x__x__x')) {
                // breakpoints are 1-indexed
                exports.theGlobalDebugger.add_breakpoint('<stdin>.py', i + 1, '0', false);
            }
        }
        // Do not show success message if we found errors that we skipped
        if (!hasWarnings && code !== last_code && !skip_faulty_found_errors) {
            last_code = code;
        }
        exports.theGlobalDebugger.set_code_starting_line(code_prefix.split('\n').length - 1);
        exports.theGlobalDebugger.set_code_lines(code.split('\n'));
        exports.theGlobalDebugger.set_program_data({
            Code: code,
            source_map: sourceMap,
            has_turtle: hasTurtle,
            has_clear: hasClear,
            has_music: hasMusic,
            Warning: hasWarnings,
            variables: variables
        });
        (0, debugging_1.startDebug)();
        return exports.theGlobalDebugger.startDebugger(() => Sk.importMainWithBody("<stdin>", false, code, true), exports.theGlobalDebugger).then(function () {
            console.log('Program executed');
            $('#stopit').hide();
            $('#runit').show();
            (0, debugging_2.stopDebug)();
            document.onkeydown = null;
            $('#keybinding_modal').hide();
            if (hasTurtle) {
                $('#save_files_container').show();
            }
            if (cb)
                cb();
        }).catch(function (err) {
            const errorMessage = errorMessageFromSkulptError(err) || null;
            if (!errorMessage) {
                throw null;
            }
            throw new Error(errorMessage);
        });
    }
    else {
        // Disable continue button, until the current instruction is completed.
        // The button is enabled again in incrementDebugLine()
        document.getElementById('debug_continue').setAttribute('disabled', 'disabled');
        // maybe remove debug marker here
        return exports.theGlobalDebugger.continueForward()
            .catch(function (err) {
            console.error(err);
            const errorMessage = errorMessageFromSkulptError(err) || null;
            if (!errorMessage) {
                throw null;
            }
            throw new Error(errorMessage);
        });
    }
    /**
     * Get the error messages from a Skulpt error
     *
     * They look like this:
     *
     * {"args":{"v":[{"v":"name 'name' is not defined"}]},"traceback":[{"lineno":3,"colno":0,"filename":"<stdin>.py"}]}
     *
     * Don't know why, so let's be defensive about it.
     */
    function errorMessageFromSkulptError(err) {
        const message = err.args && err.args.v && err.args.v[0] && err.args.v[0].v;
        return message;
    }
    function addToOutput(text, color) {
        $('<span>').text(text).css({ color }).appendTo(outputDiv);
        scrollOutputToBottom();
    }
    // output functions are configurable.  This one just appends some text
    // to a pre element.
    function outf(text) {
        addToOutput(text, 'white');
        speak(text);
    }
    function builtinRead(x) {
        if (x in skulptExternalLibraries) {
            const tmpPath = skulptExternalLibraries[x]["path"];
            let request = new XMLHttpRequest();
            request.open("GET", tmpPath, false);
            request.send();
            if (request.status !== 200) {
                return void 0;
            }
            return request.responseText;
        }
        if (Sk.builtinFiles === undefined || Sk.builtinFiles["files"][x] === undefined)
            throw "File not found: '" + x + "'";
        return Sk.builtinFiles["files"][x];
    }
    // This method draws the prompt for asking for user input.
    function inputFromInlineModal(prompt) {
        // We give the user time to give input.
        var storage = window.localStorage;
        var debug = storage.getItem("debugLine");
        if (storage.getItem("prompt-" + prompt) == null) {
            Sk.execStart = new Date(new Date().getTime() + 1000 * 60 * 60 * 24 * 365);
            document.onkeydown = null;
            $('#keybinding_modal').hide();
            return new Promise(function (ok) {
                askPromptOpen = true;
                const input = $('#ask_modal input[type="text"]');
                $('#ask_modal .caption').text(prompt);
                input.val('');
                input.attr('placeholder', prompt);
                speak(prompt);
                setTimeout(function () {
                    input.focus();
                }, 0);
                $('#ask_modal form').one('submit', function (event) {
                    askPromptOpen = false;
                    event.preventDefault();
                    $('#ask_modal').hide();
                    if (hasTurtle) {
                        $('#turtlecanvas').show();
                    }
                    // We reset the timer to the present moment.
                    Sk.execStart = new Date();
                    // We set a timeout for sending back the input, so that the input box is hidden before processing the program.
                    // Since processing the program might take some time, this timeout increases the responsiveness of the UI after
                    // replying to a query.
                    setTimeout(function () {
                        ok(input.val());
                        if (debug != null) {
                            storage.setItem("prompt-" + prompt, input.val().toString());
                        }
                        $('#output').focus();
                    }, 0);
                    return false;
                });
                $('#ask_modal').show();
                // Scroll the output div to the bottom so you can see the question
                scrollOutputToBottom();
            });
        }
        else {
            return new Promise(function (ok) {
                ok(storage.getItem("prompt-" + prompt));
            });
        }
    }
}
exports.runPythonProgram = runPythonProgram;
function speakIsMuted() {
    return $('#speak_mute_button').attr('data-muted') === 'true';
}
function toggleSpeakMute() {
    const speakMuteButton = $('#speak_mute_button');
    const speakMuteIcon = speakMuteButton.find('.fa');
    const MUTED_ATTR = 'data-muted';
    const MUTED_ICON = 'fa-volume-xmark';
    const UNMUTED_ICON = 'fa-volume-high';
    if (speakIsMuted()) {
        speakMuteButton.attr(MUTED_ATTR, 'false');
        speakMuteIcon.removeClass(MUTED_ICON).addClass(UNMUTED_ICON);
    }
    else {
        speechSynthesis.cancel();
        speakMuteButton.attr(MUTED_ATTR, 'true');
        speakMuteIcon.removeClass(UNMUTED_ICON).addClass(MUTED_ICON);
    }
}
exports.toggleSpeakMute = toggleSpeakMute;
function speak(text) {
    if (speakIsMuted()) {
        return;
    }
    var selectedURI = $('#speak_dropdown').val();
    if (!selectedURI) {
        return;
    }
    var voice = window.speechSynthesis.getVoices().filter(v => v.voiceURI === selectedURI)[0];
    if (voice) {
        let utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = voice;
        utterance.rate = 0.9;
        speechSynthesis.speak(utterance);
    }
}
function initializeSpeech() {
    // If we are running under cypress, always show the languages dropdown (even if the browser doesn't
    // have TTS capabilities), so that we can test if the logic for showing the dropdown at least runs
    // successfully.
    const isBeingTested = !!window.Cypress;
    if (!window.speechSynthesis && !isBeingTested) {
        return; /* No point in even trying */
    }
    if (!exports.theLanguage) {
        return; /* Not on a code page */
    }
    /**
     * Show the "speak" checkbox if we find that we have speech support for the
     * current language (showing an initially hidden element is a better experience
     * than hiding an initially shown element... arguably... ?)
     *
     * Also, for funzies: the speechSynthesis.getVoices() array is asynchronously
     * populated *some time* after the page loads... and we won't know when. Keep
     * on testing periodically until we got it or it's taken too long to finish.
     */
    let attempts = 0;
    const timer = setInterval(function () {
        attempts += 1;
        const voices = findVoices(exports.theLanguage);
        if (voices.length > 0 || isBeingTested) {
            for (const voice of voices) {
                $('#speak_dropdown').append($('<option>').attr('value', voice.voiceURI).text('📣 ' + voice.name));
            }
            $('#speak_container').show();
            clearInterval(timer);
        }
        if (attempts >= 20) { // ~2 seconds
            // Give up
            clearInterval(timer);
        }
    }, 100);
    function findVoices(lang) {
        // Our own "lang" is *typically* just the language code, but we also have "pt_BR".
        const m = lang.match(/^([a-z]+)/i);
        if (!m) {
            return [];
        }
        const simpleLang = m[1];
        // If the feature doesn't exist in the browser, return null
        if (!window.speechSynthesis) {
            return [];
        }
        return window.speechSynthesis.getVoices().filter(voice => voice.lang.startsWith(simpleLang));
    }
}
function get_active_and_trimmed_code() {
    exports.theGlobalEditor.trimTrailingSpace();
    const storage = window.localStorage;
    const debugLine = storage.getItem("debugLine");
    return exports.theGlobalEditor.getActiveContents(debugLine);
}
exports.get_active_and_trimmed_code = get_active_and_trimmed_code;
function getEditorContents() {
    return exports.theGlobalEditor.contents;
}
exports.getEditorContents = getEditorContents;
function confetti_cannon() {
    const canvas = document.getElementById('confetti');
    if (canvas) {
        canvas.classList.remove('hidden');
        // ignore this error, the function comes from CDN for now
        const jsConfetti = new JSConfetti({ canvas });
        // timeout for the confetti to fall down
        setTimeout(function () { canvas.classList.add('hidden'); }, 3000);
        let adventures = $('#adventures');
        let currentAdventure = $(adventures).find('.tab-selected').attr('data-tab');
        let customLevels = ['turtle', 'rock', 'haunted', 'restaurant', 'fortune', 'songs', 'dice'];
        if (customLevels.includes(currentAdventure)) {
            let currentAdventureConfetti = getConfettiForAdventure(currentAdventure !== null && currentAdventure !== void 0 ? currentAdventure : '');
            jsConfetti.addConfetti({
                emojis: currentAdventureConfetti,
                emojiSize: 45,
                confettiNumber: 100,
            });
        }
        else {
            jsConfetti.addConfetti();
        }
        const confettiButton = document.getElementById('confetti_button');
        if (confettiButton) {
            confettiButton.classList.add('hidden');
        }
    }
}
exports.confetti_cannon = confetti_cannon;
function getConfettiForAdventure(adventure) {
    if (client_messages_1.ClientMessages[adventure]) {
        return Array.from(client_messages_1.ClientMessages[adventure]).filter(x => x !== ',' && x !== ' ');
    }
    return [['🌈'], ['⚡️'], ['💥'], ['✨'], ['💫']];
}
/**
 * Scroll the output to bottom immediately
 */
function scrollOutputToBottom() {
    const outputDiv = $('#output');
    outputDiv.scrollTop(outputDiv.prop('scrollHeight'));
}
function modalStepOne(level) {
    createModal(level);
    let $modalEditor = $('#modal_editor');
    if ($modalEditor.length) {
        const dir = $('body').attr('dir');
        exports.theModalEditor = editorCreator.initializeEditorWithGutter($modalEditor, editor_1.EditorType.MODAL, dir);
    }
}
exports.modalStepOne = modalStepOne;
function showSuccessMessage(isModified) {
    removeBulb();
    var allsuccessmessages = client_messages_1.ClientMessages['Transpile_success'].split('\n');
    var randomnum = Math.floor(Math.random() * allsuccessmessages.length);
    modal_1.success.show(allsuccessmessages[randomnum], isModified);
}
function createModal(level) {
    let editor = "<div id='modal_editor' class=\"w-full flex-1 text-lg rounded\" style='height:200px; width:50vw;'></div>".replace("{level}", level.toString());
    let title = client_messages_1.ClientMessages['Program_repair'];
    modal_1.modal.repair(editor, 0, title);
}
function saveForTeacherTable(table) {
    let show_table = window.localStorage.getItem(table);
    window.localStorage.setItem(table, (show_table !== 'true').toString());
    const arrow = document.querySelector('#' + table + '_arrow');
    const table_ele = document.getElementById(table);
    const show_label = document.getElementById(table + '_show');
    const hide_label = document.getElementById(table + '_hide');
    table_ele.classList.toggle('hidden');
    show_label.classList.toggle('hidden');
    hide_label.classList.toggle('hidden');
    arrow.classList.toggle('rotate-180');
}
exports.saveForTeacherTable = saveForTeacherTable;
function getForTeacherTable(table) {
    let show_table = window.localStorage.getItem(table);
    const table_ele = document.getElementById(table);
    const arrow = document.getElementById(table + '_arrow');
    const show_label = document.getElementById(table + '_show');
    const hide_label = document.getElementById(table + '_hide');
    table_ele.classList.toggle('hidden', show_table !== 'true');
    show_label.classList.toggle('hidden', show_table === 'true');
    hide_label.classList.toggle('hidden', show_table !== 'true');
    arrow.classList.toggle('rotate-180', show_table === 'true');
}
exports.getForTeacherTable = getForTeacherTable;
/**
 * Run a code block, show an error message if we catch an exception
 */
function tryCatchErrorBox(cb) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            return yield cb();
        }
        catch (e) {
            console.log('Error', e);
            modal_1.error.show("", e.message);
        }
    });
}
exports.tryCatchErrorBox = tryCatchErrorBox;
function toggle_keyword_language(current_lang, new_lang) {
    tryCatchErrorBox(() => __awaiter(this, void 0, void 0, function* () {
        const response = yield (0, comm_1.postJson)('/translate_keywords', {
            code: exports.theGlobalEditor.contents,
            start_lang: current_lang,
            goal_lang: new_lang,
            level: exports.theLevel,
        });
        if (response) {
            const code = response.code;
            exports.theGlobalEditor.contents = code;
            const saveName = saveNameFromInput();
            // save translated code to local storage
            // such that it can be fetched after reload
            (0, local_1.localSave)(currentTabLsKey(), { saveName, code });
            $('#editor').attr('data-lang', new_lang);
            // update the whole page (example codes)
            const hash = window.location.hash;
            const queryString = window.location.search;
            const urlParams = new URLSearchParams(queryString);
            urlParams.set('keyword_language', new_lang);
            window.location.search = urlParams.toString();
            window.open(hash, "_self");
            // if in iframe, reload the topper window level.
            if (window.top && window.top !== window && !window.Cypress) {
                window.top.location.reload();
            }
        }
    }));
}
exports.toggle_keyword_language = toggle_keyword_language;
function toggle_blur_code() {
    // Switch the both icons from hiding / showing
    $('.blur_toggle').toggle();
    // Keep track of a element attribute "blurred" to indicate if blurred or not
    if ($('#editor').attr('blurred') == 'true') {
        $('#editor').css("filter", "");
        $('#editor').css("-webkit-filter", "");
        $('#editor').attr('blurred', 'false');
    }
    else {
        $('#editor').css("filter", "blur(3px)");
        $('#editor').css("-webkit-filter", "blur(3px)");
        $('#editor').attr('blurred', 'true');
    }
}
exports.toggle_blur_code = toggle_blur_code;
function change_language(lang) {
    return __awaiter(this, void 0, void 0, function* () {
        yield (0, modal_1.tryCatchPopup)(() => __awaiter(this, void 0, void 0, function* () {
            const response = yield (0, comm_1.postJson)('/change_language', { lang });
            if (response) {
                const queryString = window.location.search;
                const urlParams = new URLSearchParams(queryString);
                if (lang === 'en' || urlParams.get("language") !== null) {
                    urlParams.set("language", lang);
                    urlParams.set('keyword_language', lang);
                    window.location.search = urlParams.toString();
                }
                else {
                    location.reload();
                }
            }
        }));
    });
}
exports.change_language = change_language;
function update_view(selector_container, new_lang) {
    $('#' + selector_container + ' > div').map(function () {
        if ($(this).attr('data-lang') == new_lang) {
            $(this).show();
        }
        else {
            $(this).hide();
        }
    });
}
function select_profile_image(image) {
    $('.profile_image').removeClass("border-2 border-blue-600");
    $('#profile_image_' + image).addClass("border-2 border-blue-600");
    $('#image').val(image);
}
exports.select_profile_image = select_profile_image;
function hide_editor() {
    $('#fold_in_toggle_container').hide(); // remove once we get rid of old version
    $('#hide_editor').hide();
    $('#code_editor').addClass('lg:hidden block');
    $('#code_output').addClass('lg:col-span-2');
    $('#show_editor').show();
    $('#fold_out_toggle_container').show(); // remove once we get rid of old version
}
exports.hide_editor = hide_editor;
function show_editor() {
    $('#fold_out_toggle_container').hide(); // remove once we get rid of old version
    $('#show_editor').hide();
    $('#code_editor').removeClass('lg:hidden block');
    $('#code_output').removeClass('lg:col-span-2');
    $('#hide_editor').show();
    $('#fold_in_toggle_container').show(); // remove once we get rid of old version
}
exports.show_editor = show_editor;
// See https://github.com/skulpt/skulpt/pull/579#issue-156538278 for the JS version of this code
// We support multiple timers, even though it's unlikely we would ever need them
let timers = [];
const timeout = (func, delay) => {
    let id;
    const wrapper = () => {
        let idx = timers.indexOf(id);
        if (idx > -1) {
            timers.splice(idx, 1);
        }
        func();
    };
    id = window.setTimeout(wrapper, delay);
    timers.push(id);
};
const clearTimeouts = () => {
    timers.forEach(clearTimeout);
    timers = [];
};
function downloadSlides(level) {
    var iframe = document.getElementById(`level_${level}_slides`);
    iframe.setAttribute('src', `/slides/${level}`);
    $(`#level_${level}_slides`).on('load', function () {
        var innerDoc = iframe.contentDocument || iframe.contentWindow.document;
        var slides = innerDoc.getElementsByTagName('section');
        var slidesHTML = '';
        for (let i = 0; i < slides.length; i++) {
            var innerIframe = slides[i].getElementsByTagName('iframe');
            for (let j = 0; j < innerIframe.length; j++) {
                var a = document.createElement('a');
                a.href = 'https://www.hedy.org' + innerIframe[j].getAttribute('src');
                a.appendChild(document.createTextNode(a.href));
                slides[i].appendChild(a);
                slides[i].removeChild(innerIframe[j]);
            }
            slidesHTML += '\n' + slides[i].outerHTML;
        }
        var template = slides_template.replace('{replace}', slidesHTML);
        var zip = (0, jszip_1.default)();
        zip.file('index.html', template);
        zip.folder("lib");
        zip.folder(`hedy-level-${level}`);
        zip.generateAsync({ type: 'blob' })
            .then(function (content) {
            download(content, `hedy-level-${level}.zip`, "zip");
        });
    });
}
exports.downloadSlides = downloadSlides;
function download(data, filename, type) {
    var file = new Blob([data], { type: type });
    var a = document.createElement("a"), url = URL.createObjectURL(file);
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }, 0);
}
/**
 * Hide all things that may have been dynamically shown when switching tabs
 *
 * Reset the state of the editor.
 */
function resetWindow() {
    $('#warningbox').hide();
    $('#errorbox').hide();
    $('#okbox').hide();
    $('#repair_button').hide();
    const output = $('#output');
    const variable_button = $(output).find('#variable_button');
    const variables = $(output).find('#variables');
    output.empty();
    $('#turtlecanvas').empty();
    output.append(variable_button);
    output.append(variables);
    exports.theGlobalEditor === null || exports.theGlobalEditor === void 0 ? void 0 : exports.theGlobalEditor.clearSelection();
    exports.theGlobalEditor === null || exports.theGlobalEditor === void 0 ? void 0 : exports.theGlobalEditor.clearBreakpoints();
}
/**
 * Update page element visibilities/states based on the state of the current tab
 */
function updatePageElements() {
    var _a;
    exports.theGlobalEditor.isReadOnly = false;
    const adventure = theAdventures[currentTab];
    if (adventure) {
        const saveInfo = (0, types_1.isServerSaveInfo)(adventure.save_info)
            ? adventure.save_info
            : { id: '*dummy*' };
        // SHARING SETTINGS
        // Star on "share" button is filled if program is already public, outlined otherwise
        const isPublic = !!saveInfo.public;
        $('#share_program_button')
            .toggleClass('active-bluebar-btn', isPublic);
        $(`#share-${isPublic ? 'public' : 'private'}`).prop('checked', true);
        // Show <...data-view="if-public-url"> only if we have a public url
        $('[data-view="if-public"]').toggle(isPublic);
        $('[data-view="if-public-url"]').toggle(!!saveInfo.public_url);
        $('input[data-view="public-url"]').val((_a = saveInfo.public_url) !== null && _a !== void 0 ? _a : '');
        // Paper plane on "hand in" button is filled if program is already submitted, outlined otherwise
        const isSubmitted = !!saveInfo.submitted;
        // Remove once we get rid of the old version
        $('#hand_in_button')
            .toggleClass('active-bluebar-btn', isSubmitted);
        // Show <...data-view="if-submitted"> only if we have a public url
        $('[data-view="if-submitted"]').toggle(isSubmitted);
        $('[data-view="if-not-submitted"]').toggle(!isSubmitted);
        const icon = document.querySelector(`*[data-tab="${adventure.short_name}"][data-level="${exports.theLevel}"] > div > i[data-status-icon]`);
        icon === null || icon === void 0 ? void 0 : icon.classList.toggle('fa-paper-plane', isSubmitted && !(icon === null || icon === void 0 ? void 0 : icon.classList.contains('fa-circle-check')));
        const hand_in_btn = document.getElementById('hand_in');
        if (isSubmitted) {
            hand_in_btn === null || hand_in_btn === void 0 ? void 0 : hand_in_btn.setAttribute('disabled', 'disabled');
        }
        else {
            hand_in_btn === null || hand_in_btn === void 0 ? void 0 : hand_in_btn.removeAttribute('disabled');
        }
        exports.theGlobalEditor.isReadOnly = isSubmitted;
        // All of these are for the buttons added in the new version of the code-page
        $('#program_name_container').show();
        $('#share_program_button').show();
        $('#read_outloud_button_container').show();
        $('#cheatsheet_dropdown_container').show();
        $('#commands_dropdown_container').show();
        $('#hand_in_button').show();
    }
}
/**
 * After switching tabs, show/hide elements
 */
function reconfigurePageBasedOnTab() {
    resetWindow();
    updatePageElements();
    const adventure = theAdventures[currentTab];
    if (adventure) {
        $('#program_name').val(adventure.save_name);
        exports.theGlobalEditor.contents = adventure.editor_contents;
    }
}
/**
 * Find the containing modal for the event target, and close it
 *
 * The modal will be the containing HTML element that has data-modal="true".
 *
 * Intended to be used from HTML: click="hedyApp.closeContainingModal(this)"
 */
function closeContainingModal(target) {
    $(target).closest('[data-modal="true"]').hide();
}
exports.closeContainingModal = closeContainingModal;
function initializeShareProgramButtons() {
    $('input[type="radio"][name="public"]').on('change', (ev) => {
        if (ev.target.checked) {
            // Async-safe copy of current tab
            const adventure = theAdventures[currentTab];
            (0, modal_1.tryCatchPopup)(() => __awaiter(this, void 0, void 0, function* () {
                yield saveIfNecessary();
                const saveInfo = (0, types_1.isServerSaveInfo)(adventure === null || adventure === void 0 ? void 0 : adventure.save_info) ? adventure === null || adventure === void 0 ? void 0 : adventure.save_info : undefined;
                if (!saveInfo) {
                    throw new Error('This program does not have an id');
                }
                yield (0, comm_1.postNoResponse)(`/programs/share/${saveInfo.id}`, {});
            }));
        }
    });
}
function initializeHandInButton() {
    $('#do_hand_in_button').on('click', () => {
        // Async-safe copy of current tab
        const adventure = theAdventures[currentTab];
        (0, modal_1.tryCatchPopup)(() => __awaiter(this, void 0, void 0, function* () {
            yield saveIfNecessary();
            const saveInfo = (0, types_1.isServerSaveInfo)(adventure === null || adventure === void 0 ? void 0 : adventure.save_info) ? adventure.save_info : undefined;
            if (!saveInfo) {
                throw new Error('This program does not have an id');
            }
            const response = yield (0, comm_1.postJson)('/programs/submit', {
                id: saveInfo.id,
            });
            modal_1.modal.notifySuccess(response.message);
            if (response.save_info) {
                adventure.save_info = response.save_info;
            }
            updatePageElements();
        }));
    });
}
/**
 * Initialize copy to clipboard buttons.
 *
 * For all elements with data-action="copy-to-clipboard", find the containing
 * data-copy="container" items and an <input> in there, and copy it to the clipboard.
 */
function initializeCopyToClipboard() {
    $('[data-action="copy-to-clipboard"]').on('click', (ev) => {
        const text = $(ev.target).closest('[data-copy="container"]').find('input').val();
        if (typeof text === 'string') {
            copy_to_clipboard(text, client_messages_1.ClientMessages.copy_link_to_share);
        }
    });
}
function saveNameFromInput() {
    return $('#program_name').val();
}
function programNeedsSaving(adventureName) {
    const adventure = theAdventures[adventureName];
    if (!adventure) {
        return false;
    }
    // We need to save if the content changed, OR if we have the opportunity to
    // save a program that was loaded from local storage to the server.
    // (Submitted programs are never saved again).
    const programChanged = exports.theGlobalEditor.contents !== adventure.editor_contents;
    const nameChanged = $('#program_name').val() !== adventure.save_name;
    const localStorageCanBeSavedToServer = theUserIsLoggedIn && adventure.save_info === 'local-storage';
    const isUnchangeable = (0, types_1.isServerSaveInfo)(adventure.save_info) ? adventure.save_info.submitted : false;
    // Do not autosave the program if the size is very small compared to the previous
    // save. This protects against accidental `Ctrl-A, hit a key` and everything is gone. Clicking the
    // "Run" button will always save regardless of size.
    const wasSavedBefore = adventure.save_info !== undefined;
    const suspiciouslySmallFraction = 0.5;
    const programSuspiciouslyShrunk = wasSavedBefore && exports.theGlobalEditor.contents.length < adventure.editor_contents.length * suspiciouslySmallFraction;
    return (programChanged || nameChanged || localStorageCanBeSavedToServer) && !isUnchangeable && !programSuspiciouslyShrunk;
}
/**
 * (Re)set a timer to trigger a save in N second
 */
let saveTimer;
function triggerAutomaticSave() {
    const saveSeconds = 20;
    cancelPendingAutomaticSave();
    saveTimer = window.setTimeout(() => saveIfNecessary(), saveSeconds * 1000);
}
exports.triggerAutomaticSave = triggerAutomaticSave;
function cancelPendingAutomaticSave() {
    if (saveTimer) {
        window.clearTimeout(saveTimer);
    }
}
let autoSaveEnabled = true;
function disableAutomaticSaving() {
    autoSaveEnabled = false;
}
function saveIfNecessary() {
    return __awaiter(this, void 0, void 0, function* () {
        if (!autoSaveEnabled) {
            return;
        }
        // Async-safe copy of current tab
        const adventureName = currentTab;
        const adventure = theAdventures[adventureName];
        if (!programNeedsSaving(adventureName) || !adventure) {
            return;
        }
        console.info('Saving program automatically...');
        const code = exports.theGlobalEditor.contents;
        const saveName = saveNameFromInput();
        if (theUserIsLoggedIn && saveName) {
            const saveInfo = (0, types_1.isServerSaveInfo)(adventure.save_info) ? adventure.save_info : undefined;
            const response = yield (0, comm_1.postJson)('/programs', {
                level: exports.theLevel,
                lang: exports.theLanguage,
                name: saveName,
                code: code,
                adventure_name: adventureName,
                program_id: saveInfo === null || saveInfo === void 0 ? void 0 : saveInfo.id,
                // We pass 'public' in here to save the backend a lookup
                share: saveInfo === null || saveInfo === void 0 ? void 0 : saveInfo.public,
                short_name: adventure.short_name,
            });
            // Record that we saved successfully
            adventure.editor_contents = code;
            if (response.save_info) {
                adventure.save_info = response.save_info;
            }
            (0, local_1.localDelete)(currentTabLsKey());
        }
        else {
            (0, local_1.localSave)(currentTabLsKey(), { saveName, code });
            adventure.editor_contents = code;
        }
    });
}
function currentTabLsKey() {
    return `save-${currentTab}-${exports.theLevel}`;
}
function goToLevel(level) {
    const hash = window.location.hash;
    let newPath = window.location.pathname.replace(/\/\d+/, `/${level}`);
    if (!newPath.includes(level)) {
        newPath = window.location.pathname + `/${level}`;
    }
    window.location.pathname = newPath;
    window.location.hash = hash;
}
exports.goToLevel = goToLevel;
function emptyEditor() {
    exports.theGlobalEditor.contents = "";
}
exports.emptyEditor = emptyEditor;
function open_index_pane(e) {
    var _a;
    const target = e.target;
    const button = target.closest('button');
    if (!button)
        return;
    const level = button.id.split('_')[1];
    const pane = document.getElementById(`level_${level}_pane`);
    if (!pane)
        return;
    // If this pane is already open, close it
    // Otherwise, close all other panes and open this one
    if (pane.classList.contains('sliding-content-open')) {
        pane.classList.remove('sliding-content-open');
        pane.classList.add('sliding-content-closed');
        (_a = document.getElementById(`level_${level}_arrow`)) === null || _a === void 0 ? void 0 : _a.classList.toggle('rotate-180');
    }
    else {
        document.querySelectorAll('.sliding-content-open').forEach((el) => {
            el.classList.remove('sliding-content-open');
            el.classList.add('sliding-content-closed');
            const level = el.id.split('_')[1];
            const arrow = document.getElementById(`level_${level}_arrow`);
            arrow === null || arrow === void 0 ? void 0 : arrow.classList.toggle('rotate-180');
        });
        // Open the selected pane
        pane.classList.remove('sliding-content-closed');
        pane.classList.add('sliding-content-open');
        const arrow = document.getElementById(`level_${level}_arrow`);
        arrow === null || arrow === void 0 ? void 0 : arrow.classList.toggle('rotate-180');
        // sleep for 400 miliseconds to settle animations
        setTimeout(() => {
            pane.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            const opened_level_button = pane === null || pane === void 0 ? void 0 : pane.previousElementSibling;
            opened_level_button === null || opened_level_button === void 0 ? void 0 : opened_level_button.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 400);
    }
}
exports.open_index_pane = open_index_pane;
function open_index_dropdown() {
    var _a;
    $('#dropdown-level').slideToggle('medium');
    (_a = document.getElementById('dropdown_index_arrow')) === null || _a === void 0 ? void 0 : _a.classList.toggle('rotate-180');
    const button = document.getElementById('dropdown_open_button');
    if (!button)
        return;
    const opened_pane = document.querySelector('.sliding-content-open');
    const opened_level_button = opened_pane === null || opened_pane === void 0 ? void 0 : opened_pane.previousElementSibling;
    opened_level_button === null || opened_level_button === void 0 ? void 0 : opened_level_button.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
exports.open_index_dropdown = open_index_dropdown;
function moreAdventures() {
    const button = document.getElementById('dropdown_open_button');
    if (!button)
        return;
    if (button.getBoundingClientRect().top < 0) {
        button.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(open_index_dropdown, 500);
    }
    else {
        open_index_dropdown();
    }
}
exports.moreAdventures = moreAdventures;

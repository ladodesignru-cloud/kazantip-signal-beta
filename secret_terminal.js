// Module 8: Secret Terminal (Easter Egg)
// Konami-like code for the landing page

const TERMINAL_LOGIC = {
    sequence: "SIGNAL", // Word to type to trigger the terminal
    
    on_trigger: () => {
        /**
         * 1. Hard Glitch Transition
         * 2. Overlays a black DOS-style terminal window
         * 3. Displays random fragments of Lore (Archeology)
         */
        
        const LORE_FRAGMENTS = [
            "ID: 0x9F32 - Проект 'Сигнал' был запущен в 2026 году. Или в 1992? Данные повреждены.",
            "ERROR: Вы не должны были здесь находиться. Но теперь вы — часть кода.",
            "LOG: Обнаружен резонанс с сектором 'Z'. Глитч неизбежен.",
            "SBT-VISA: Ваша подпись в эфире уже оставлена."
        ];
        
        return {
            action: "OPEN_TERMINAL_OVERLAY",
            content: LORE_FRAGMENTS[Math.floor(Math.random() * LORE_FRAGMENTS.length)],
            visual_effect: "CRT_SCANLINES_HIGH_INTENSITY"
        };
    }
};

export default TERMINAL_LOGIC;

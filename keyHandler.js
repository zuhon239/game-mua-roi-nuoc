class KeyHandler {
    constructor() {
        this.currentSequence = '';
        this.targetSequence = '';
        this.sequenceTimeout = null;
        this.isWaiting = false;
        this.keyDelay = 500; // 1 second delay between keys
        this.lastKeyTime = 0;
        
        this.initializeKeyListeners();
    }

    initializeKeyListeners() {
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Add click listeners for mobile support
        document.querySelectorAll('.key').forEach(key => {
            key.addEventListener('click', () => {
                this.handleKeyPress({ key: key.dataset.key.toLowerCase() });
            });
        });
    }

    setNewSequence(sequence, timeLimit) {
        this.targetSequence = sequence;
        this.currentSequence = '';
        this.displaySequence();
        
        if (this.sequenceTimeout) {
            clearTimeout(this.sequenceTimeout);
        }
        
        this.sequenceTimeout = setTimeout(() => {
            this.checkSequence(false);
        }, timeLimit);
    }

    handleKeyPress(e) {
        if (this.isWaiting) return;
        
        const key = e.key.toLowerCase();
        if (!['w', 'a', 's', 'd'].includes(key)) return;

        const currentTime = Date.now();
        if (currentTime - this.lastKeyTime < this.keyDelay) return;

        this.lastKeyTime = currentTime;
        this.currentSequence += key.toUpperCase();
        this.highlightKey(key.toUpperCase());
        this.checkSequence(true);

        this.isWaiting = true;
        setTimeout(() => {
            this.isWaiting = false;
        }, this.keyDelay);
    }

    highlightKey(key) {
        const keyElement = document.querySelector(`[data-key="${key}"]`);
        keyElement.classList.add('active');
        setTimeout(() => {
            keyElement.classList.remove('active');
        }, this.keyDelay);
    }

    displaySequence() {
        const display = document.querySelector('.sequence-display');
        display.innerHTML = this.targetSequence.split('').map(key => 
            `<span class="sequence-key">${key}</span>`
        ).join('');
    }

    checkSequence(partial) {
        if (partial) {
            if (!this.targetSequence.startsWith(this.currentSequence)) {
                this.triggerFailure();
            }
        } else {
            if (this.currentSequence === this.targetSequence) {
                this.triggerSuccess();
            } else {
                this.triggerFailure();
            }
        }
    }

    triggerSuccess() {
        document.dispatchEvent(new CustomEvent('sequenceSuccess'));
    }

    triggerFailure() {
        document.dispatchEvent(new CustomEvent('sequenceFailed'));
    }
}

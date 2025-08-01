class GameManager {
    constructor() {
        this.currentChapter = 1;
        this.currentSequenceIndex = 0;
        this.keyHandler = new KeyHandler();
        this.score = 0;
        
        this.initializeGameEvents();
    }

    initializeGameEvents() {
        document.addEventListener('sequenceSuccess', () => this.handleSuccess());
        document.addEventListener('sequenceFailed', () => this.handleFailure());
    }

    startChapter(chapterNum) {
        this.currentChapter = chapterNum;
        this.currentSequenceIndex = 0;
        const chapter = chapters[chapterNum];
        
        this.updateNPCDialogue(chapter.npcDialogue[0]);
        this.startNewSequence();
    }

    startNewSequence() {
        const chapter = chapters[this.currentChapter];
        const sequence = chapter.sequences[this.currentSequenceIndex];
        
        if (!sequence) {
            this.completeChapter();
            return;
        }

        this.updateNPCDialogue(sequence.description);
        this.keyHandler.setNewSequence(sequence.keys, sequence.time);
        displaySequence(sequence.keys); // Hiển thị keys của sequence mới
    }

    handleSuccess() {
        this.showFeedback("Tuyệt vời!", "success");
        this.score += 100 * chapters[this.currentChapter].difficulty;
        
        setTimeout(() => {
            this.currentSequenceIndex++;
            this.startNewSequence();
        }, 1000);
    }

    handleFailure() {
        this.showFeedback("Thử lại nào!", "failure");
        this.startNewSequence();
    }

    completeChapter() {
        if (this.currentChapter < Object.keys(chapters).length) {
            this.showFeedback("Chương tiếp theo!", "success");
            setTimeout(() => {
                this.startChapter(this.currentChapter + 1);
            }, 2000);
        } else {
            this.showFeedback("Chúc mừng! Bạn đã hoàn thành!", "success");
        }
    }

    updateNPCDialogue(text) {
        document.querySelector('.dialogue-text').textContent = text;
    }

    showFeedback(message, type) {
        const feedback = document.querySelector('.feedback-message');
        feedback.textContent = message;
        feedback.className = `feedback-message ${type}`;
        
        setTimeout(() => {
            feedback.textContent = '';
        }, 2000);
    }
}

function displaySequence(sequence) {
    const sequenceContainer = document.querySelector('.sequence-keys');
    sequenceContainer.innerHTML = '';
    
    sequence.forEach((key, index) => {
        const keyElement = document.createElement('div');
        keyElement.className = 'sequence-key';
        if (index === 0) keyElement.classList.add('current');
        keyElement.textContent = key;
        sequenceContainer.appendChild(keyElement);
    });
}

function handleKeyPress(key, currentIndex) {
    const sequenceKeys = document.querySelectorAll('.sequence-key');
    const currentKey = sequenceKeys[currentIndex];
    
    if (currentKey) {
        if (key.toUpperCase() === currentKey.textContent) {
            // Correct key pressed
            currentKey.classList.remove('current');
            currentKey.classList.add('completed');
            
            // Add ripple effect
            const ripple = document.createElement('div');
            ripple.classList.add('ripple');
            currentKey.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
            
            // Move to next key if there is one
            if (currentIndex + 1 < sequenceKeys.length) {
                sequenceKeys[currentIndex + 1].classList.add('current');
            }
        } else {
            // Wrong key pressed
            currentKey.classList.add('wrong');
            document.querySelector('.water-stage').classList.add('shake'); // Apply shake to water-stage
            
            // Reset sequence display and shake effect
            setTimeout(() => {
                sequenceKeys.forEach((key, index) => {
                    key.classList.remove('completed', 'current', 'wrong');
                    const ripples = key.querySelectorAll('.ripple');
                    ripples.forEach(ripple => ripple.remove());
                    if (index === 0) key.classList.add('current');
                });
                document.querySelector('.water-stage').classList.remove('shake');
            }, 500);
        }
    }
}

// Thêm hàm để xử lý hiệu ứng khi reset sequence
function resetSequenceDisplay() {
    const sequenceKeys = document.querySelectorAll('.sequence-key');
    sequenceKeys.forEach(key => {
        key.classList.remove('active', 'wrong');
        const ripples = key.querySelectorAll('.ripple');
        ripples.forEach(ripple => ripple.remove());
    });
}

// Initialize game when document is ready
document.addEventListener('DOMContentLoaded', () => {
    const game = new GameManager();
    game.startChapter(1);
});
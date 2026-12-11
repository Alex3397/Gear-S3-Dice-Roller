window.onload = function () {
    // Lista exata solicitada
    const diceList = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
    let currentIndex = 2; // Começa no d6
    let isRolling = false;

    const svgElement = document.getElementById('dice-svg');
    const valueText = document.getElementById('dice-value');
    const typeText = document.getElementById('dice-type');
    const container = document.getElementById('app-container');

    // Atualiza a tela ao trocar de dado
    function updateDiceDisplay() {
        const sides = diceList[currentIndex];
        typeText.textContent = 'd' + sides;
        valueText.textContent = sides; // Mostra o valor máximo como prévia
        
        // Vibração curta ao trocar de dado (se suportado)
        if (navigator.vibrate) navigator.vibrate(25);
    }

    // Navegar entre os dados
    function nextDice() {
        if (isRolling) return;
        currentIndex = (currentIndex + 1) % diceList.length;
        updateDiceDisplay();
    }

    function prevDice() {
        if (isRolling) return;
        currentIndex = (currentIndex - 1 + diceList.length) % diceList.length;
        updateDiceDisplay();
    }

    // Função para rolar o dado
    function rollDice() {
        if (isRolling) return;
        isRolling = true;

        const sides = diceList[currentIndex];
        svgElement.classList.add('rolling');
        
        // Vibração de rolagem
        if (navigator.vibrate) navigator.vibrate([40, 30, 60]);

        // Efeito visual de números embaralhando rápido
        let ticks = 0;
        const shuffleInterval = setInterval(() => {
            valueText.textContent = Math.floor(Math.random() * sides) + 1;
            ticks++;
            if (ticks >= 6) {
                clearInterval(shuffleInterval);
                const finalResult = Math.floor(Math.random() * sides) + 1;
                valueText.textContent = finalResult;
                svgElement.classList.remove('rolling');
                isRolling = false;
            }
        }, 50);
    }

    // 1. Suporte ao Bezel Giratório do Gear S3
    document.addEventListener('rotarydetent', function (ev) {
        const direction = ev.detail.direction;
        if (direction === 'CW') {
            nextDice();
        } else if (direction === 'CCW') {
            prevDice();
        }
    });

    // 2. Suporte a Gestos Touch (Horizontal = Trocar / Para cima = Rolar) e Toque no Centro
    let touchStartX = 0;
    let touchStartY = 0;

    container.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, false);

    container.addEventListener('touchend', function (e) {
        const touchEndX = e.changedTouches[0].screenX;
        const touchEndY = e.changedTouches[0].screenY;

        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;

        const swipeThreshold = 40; // Sensibilidade do deslize em pixels

        // Verifica se foi um toque parado (tap) no centro
        if (Math.abs(diffX) < 15 && Math.abs(diffY) < 15) {
            rollDice();
            return;
        }

        // Verifica se o movimento foi mais horizontal ou vertical
        if (Math.abs(diffX) > Math.abs(diffY)) {
            if (Math.abs(diffX) > swipeThreshold) {
                if (diffX > 0) {
                    prevDice(); // Deslizou para a direita
                } else {
                    nextDice(); // Deslizou para a esquerda
                }
            }
        } else {
            // Deslizou para cima (diffY negativo)
            if (diffY < -swipeThreshold) {
                rollDice();
            }
        }
    }, false);

    // 3. Botão físico "Voltar" do relógio fecha o app
    window.addEventListener('tizenhwkey', function (ev) {
        if (ev.keyName === 'back') {
            try {
                tizen.application.getCurrentApplication().exit();
            } catch (ignore) {}
        }
    });

    updateDiceDisplay();
};

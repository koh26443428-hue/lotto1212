/**
 * 연금복권 720+ 번호 추천 사이트 Core Logic & Components
 */

class LottoApp extends HTMLElement {
    constructor() {
        super();
        this.history = JSON.parse(localStorage.getItem('lotto-history')) || [];
        this.currentTickets = [];
    }

    connectedCallback() {
        this.render();
        this.setupEventListeners();
    }

    // 1~5조 중 하나, 0~9 숫자 6개 생성
    generateTicket() {
        const group = Math.floor(Math.random() * 5) + 1;
        const numbers = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10));
        return { group, numbers, id: Date.now() + Math.random() };
    }

    handleGenerate() {
        // 한 번에 5개 세트 생성
        this.currentTickets = Array.from({ length: 5 }, () => this.generateTicket());
        
        // 히스토리에 추가 (최근 10개만 유지)
        const timestamp = new Date().toLocaleString('ko-KR');
        this.history = [{ timestamp, tickets: this.currentTickets }, ...this.history].slice(0, 10);
        localStorage.setItem('lotto-history', JSON.stringify(this.history));
        
        this.render();
        // Lucide 아이콘 다시 그리기 (새로 생성된 요소들을 위해)
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    setupEventListeners() {
        this.addEventListener('click', (e) => {
            if (e.target.closest('.btn-generate')) {
                this.handleGenerate();
            }
        });
    }

    render() {
        this.innerHTML = `
            <div class="glass-card">
                <button class="btn-generate">
                    <i data-lucide="sparkles"></i>
                    행운의 번호 추천받기
                </button>
            </div>

            ${this.currentTickets.length > 0 ? `
                <div class="ticket-container">
                    <h2 class="section-title"><i data-lucide="check-circle"></i> 추천 번호</h2>
                    ${this.currentTickets.map(ticket => `
                        <div class="ticket">
                            <div class="group-tag">${ticket.group}조</div>
                            <div class="numbers">
                                ${ticket.numbers.map(n => `<div class="digit">${n}</div>`).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
            ` : ''}

            <div class="glass-card">
                <h2 class="section-title"><i data-lucide="history"></i> 최근 생성 내역</h2>
                <div class="history-list">
                    ${this.history.length > 0 ? this.history.map(item => `
                        <div class="history-item">
                            <span class="history-time">${item.timestamp}</span>
                            <span class="history-summary">${item.tickets[0].group}조 ... ${item.tickets.length}세트</span>
                        </div>
                    `).join('') : `
                        <div class="empty-state">아직 생성된 번호가 없습니다.</div>
                    `}
                </div>
            </div>
        `;
    }
}

// 웹 컴포넌트 등록
customElements.define('lotto-app', LottoApp);

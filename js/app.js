/**
 * Profit Pilot Lab - Main Application
 * Micro-SaaS Idea Scoring & Launch Planner
 */

(function() {
    'use strict';

    // ========================================
    // Data Store
    // ========================================
    const Store = {
        get(key, defaultValue = null) {
            try {
                const data = localStorage.getItem(`ppl_${key}`);
                return data ? JSON.parse(data) : defaultValue;
            } catch (e) {
                return defaultValue;
            }
        },

        set(key, value) {
            try {
                localStorage.setItem(`ppl_${key}`, JSON.stringify(value));
            } catch (e) {
                console.error('Storage error:', e);
            }
        },

        // Ideas
        getIdeas() {
            return this.get('ideas', []);
        },

        saveIdea(idea) {
            const ideas = this.getIdeas();
            ideas.push({
                ...idea,
                id: Date.now(),
                createdAt: new Date().toISOString()
            });
            this.set('ideas', ideas);
            return ideas;
        },

        deleteIdea(id) {
            const ideas = this.getIdeas().filter(i => i.id !== id);
            this.set('ideas', ideas);
            return ideas;
        },

        updateIdea(id, updates) {
            const ideas = this.getIdeas().map(i => 
                i.id === id ? { ...i, ...updates } : i
            );
            this.set('ideas', ideas);
            return ideas;
        },

        // Scores
        getScores() {
            return this.get('scores', {});
        },

        saveScore(ideaId, scores) {
            const allScores = this.getScores();
            allScores[ideaId] = {
                ...scores,
                total: Object.values(scores).reduce((a, b) => a + b, 0),
                updatedAt: new Date().toISOString()
            };
            this.set('scores', allScores);
            return allScores;
        },

        // Plan Tasks
        getTasks(ideaId) {
            return this.get(`tasks_${ideaId}`, {});
        },

        saveTask(ideaId, taskId, completed) {
            const tasks = this.getTasks(ideaId);
            tasks[taskId] = completed;
            this.set(`tasks_${ideaId}`, tasks);
            return tasks;
        },

        // Revenue
        getRevenue() {
            return this.get('revenue', {
                mrr: 0,
                customers: 0,
                history: []
            });
        },

        updateRevenue(data) {
            const current = this.getRevenue();
            const updated = {
                ...current,
                ...data,
                history: [
                    { date: new Date().toISOString(), mrr: data.mrr || current.mrr },
                    ...current.history
                ].slice(0, 20)
            };
            this.set('revenue', updated);
            return updated;
        },

        // Theme
        getTheme() {
            return this.get('theme', 'light');
        },

        setTheme(theme) {
            this.set('theme', theme);
        },

        // Checklist
        getChecklist() {
            return this.get('checklist', {});
        },

        saveChecklistItem(index, checked) {
            const checklist = this.getChecklist();
            checklist[index] = checked;
            this.set('checklist', checklist);
            return checklist;
        }
    };

    // ========================================
    // UI Helpers
    // ========================================
    const UI = {
        toast(message, duration = 2000) {
            let toast = document.querySelector('.toast');
            if (!toast) {
                toast = document.createElement('div');
                toast.className = 'toast';
                document.body.appendChild(toast);
            }
            toast.textContent = message;
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), duration);
        },

        formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
            });
        },

        formatCurrency(amount) {
            return amount.toLocaleString('en-US');
        }
    };

    // ========================================
    // Theme Manager
    // ========================================
    const ThemeManager = {
        init() {
            const theme = Store.getTheme();
            this.apply(theme);
            
            document.getElementById('themeToggle').addEventListener('click', () => {
                const current = document.documentElement.getAttribute('data-theme');
                const newTheme = current === 'dark' ? 'light' : 'dark';
                this.apply(newTheme);
                Store.setTheme(newTheme);
            });
        },

        apply(theme) {
            document.documentElement.setAttribute('data-theme', theme);
            const icon = document.querySelector('.theme-icon');
            icon.textContent = theme === 'dark' ? '☀️' : '🌙';
        }
    };

    // ========================================
    // Navigation
    // ========================================
    const Navigation = {
        init() {
            const navItems = document.querySelectorAll('.nav-item');
            navItems.forEach(item => {
                item.addEventListener('click', () => {
                    const screenId = item.dataset.screen;
                    this.showScreen(screenId);
                    
                    navItems.forEach(n => n.classList.remove('active'));
                    item.classList.add('active');
                });
            });
        },

        showScreen(screenId) {
            document.querySelectorAll('.screen').forEach(s => {
                s.classList.remove('active');
            });
            document.getElementById(screenId).classList.add('active');
            
            // Refresh screen-specific data
            if (screenId === 'scoreboardScreen') Scoreboard.refresh();
            if (screenId === 'planScreen') Plan.refresh();
            if (screenId === 'revenueScreen') Revenue.refresh();
        }
    };

    // ========================================
    // Idea Inbox
    // ========================================
    const IdeaInbox = {
        init() {
            this.render();
            
            document.getElementById('addIdeaBtn').addEventListener('click', () => {
                this.addIdea();
            });
        },

        addIdea() {
            const title = document.getElementById('ideaTitle').value.trim();
            const description = document.getElementById('ideaDescription').value.trim();
            const category = document.getElementById('ideaCategory').value;

            if (!title) {
                UI.toast('Please enter an idea title');
                return;
            }

            Store.saveIdea({ title, description, category });
            
            // Clear inputs
            document.getElementById('ideaTitle').value = '';
            document.getElementById('ideaDescription').value = '';
            document.getElementById('ideaCategory').value = '';

            this.render();
            UI.toast('Idea saved! 💡');
        },

        deleteIdea(id) {
            if (confirm('Delete this idea?')) {
                Store.deleteIdea(id);
                this.render();
                UI.toast('Idea deleted');
            }
        },

        render() {
            const ideas = Store.getIdeas();
            const scores = Store.getScores();
            const container = document.getElementById('ideasList');

            if (ideas.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-icon">💭</div>
                        <p class="empty-text">No ideas yet. Add your first micro-SaaS idea above!</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = ideas.slice().reverse().map(idea => {
                const score = scores[idea.id];
                const scoreDisplay = score ? `<span class="idea-score">Score: ${score.total}/50</span>` : '';
                const categoryLabel = idea.category ? `<span class="idea-category">${idea.category}</span>` : '';
                
                return `
                    <div class="idea-card" data-id="${idea.id}">
                        <div class="idea-header">
                            <span class="idea-title">${this.escapeHtml(idea.title)}</span>
                            ${categoryLabel}
                        </div>
                        ${idea.description ? `<p class="idea-desc">${this.escapeHtml(idea.description)}</p>` : ''}
                        <div class="idea-footer">
                            <span class="idea-date">${UI.formatDate(idea.createdAt)}</span>
                            <div class="idea-actions">
                                ${scoreDisplay}
                                <button class="idea-btn" onclick="IdeaInbox.deleteIdea(${idea.id})" title="Delete">🗑️</button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        },

        escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        },

        populateSelects() {
            const ideas = Store.getIdeas();
            const options = ideas.map(i => `<option value="${i.id}">${i.title}</option>`).join('');
            
            document.getElementById('scoreIdeaSelect').innerHTML = 
                '<option value="">Select an idea to score</option>' + options;
            document.getElementById('planIdeaSelect').innerHTML = 
                '<option value="">Select idea for planning</option>' + options;
        }
    };

    // ========================================
    // Scoreboard
    // ========================================
    const Scoreboard = {
        currentScores: { pain: 5, market: 5, speed: 5, competition: 5, monetization: 5 },

        init() {
            const sliders = document.querySelectorAll('.score-slider');
            sliders.forEach(slider => {
                slider.addEventListener('input', (e) => {
                    const factor = e.target.dataset.factor;
                    const value = parseInt(e.target.value);
                    this.currentScores[factor] = value;
                    e.target.nextElementSibling.textContent = value;
                    this.updateTotal();
                });
            });

            document.getElementById('saveScoreBtn').addEventListener('click', () => {
                this.saveScore();
            });

            document.getElementById('scoreIdeaSelect').addEventListener('change', (e) => {
                if (e.target.value) {
                    this.loadScores(e.target.value);
                }
            });
        },

        updateTotal() {
            const total = Object.values(this.currentScores).reduce((a, b) => a + b, 0);
            document.getElementById('totalScore').textContent = total;
        },

        loadScores(ideaId) {
            const scores = Store.getScores()[ideaId];
            if (scores) {
                Object.keys(scores).forEach(key => {
                    if (key !== 'total' && key !== 'updatedAt') {
                        this.currentScores[key] = scores[key];
                        const slider = document.querySelector(`[data-factor="${key}"]`);
                        if (slider) {
                            slider.value = scores[key];
                            slider.nextElementSibling.textContent = scores[key];
                        }
                    }
                });
                this.updateTotal();
            }
        },

        saveScore() {
            const ideaId = document.getElementById('scoreIdeaSelect').value;
            if (!ideaId) {
                UI.toast('Please select an idea first');
                return;
            }

            Store.saveScore(parseInt(ideaId), { ...this.currentScores });
            this.renderRanked();
            IdeaInbox.render();
            UI.toast('Score saved! ⭐');
        },

        renderRanked() {
            const ideas = Store.getIdeas();
            const scores = Store.getScores();
            
            const ranked = ideas
                .map(idea => ({ ...idea, score: scores[idea.id]?.total || 0 }))
                .sort((a, b) => b.score - a.score)
                .slice(0, 5);

            const container = document.getElementById('rankedIdeas');
            
            if (ranked.length === 0 || ranked.every(i => i.score === 0)) {
                container.innerHTML = '';
                return;
            }

            container.innerHTML = `
                <h3 class="ranked-header">🏆 Top Ideas</h3>
                ${ranked.map((idea, index) => {
                    let rankClass = '';
                    if (index === 0) rankClass = 'gold';
                    else if (index === 1) rankClass = 'silver';
                    else if (index === 2) rankClass = 'bronze';
                    
                    return `
                        <div class="ranked-item">
                            <span class="rank-number ${rankClass}">${index + 1}</span>
                            <div class="rank-info">
                                <span class="rank-title">${idea.title}</span>
                                <span class="rank-score">${idea.score}/50 points</span>
                            </div>
                        </div>
                    `;
                }).join('')}
            `;
        },

        refresh() {
            IdeaInbox.populateSelects();
            this.renderRanked();
        }
    };

    // ========================================
    // 90-Day Plan
    // ========================================
    const Plan = {
        currentIdeaId: null,

        init() {
            document.getElementById('planIdeaSelect').addEventListener('change', (e) => {
                this.currentIdeaId = e.target.value ? parseInt(e.target.value) : null;
                this.loadProgress();
            });

            document.querySelectorAll('.task-check').forEach(checkbox => {
                checkbox.addEventListener('change', (e) => {
                    if (this.currentIdeaId) {
                        Store.saveTask(this.currentIdeaId, e.target.id, e.target.checked);
                        this.updateProgress();
                    } else {
                        e.target.checked = false;
                        UI.toast('Select an idea first');
                    }
                });
            });
        },

        loadProgress() {
            if (!this.currentIdeaId) {
                document.querySelectorAll('.task-check').forEach(c => c.checked = false);
                this.updatePhaseProgress(1, 0, 5);
                this.updatePhaseProgress(2, 0, 5);
                this.updatePhaseProgress(3, 0, 5);
                this.updateOverallProgress(0);
                return;
            }

            const tasks = Store.getTasks(this.currentIdeaId);
            document.querySelectorAll('.task-check').forEach(checkbox => {
                checkbox.checked = tasks[checkbox.id] || false;
            });

            this.updateProgress();
        },

        updateProgress() {
            if (!this.currentIdeaId) return;

            const tasks = Store.getTasks(this.currentIdeaId);
            let totalCompleted = 0;

            // Phase 1 (tasks 1-5)
            const phase1Completed = ['task1', 'task2', 'task3', 'task4', 'task5']
                .filter(id => tasks[id]).length;
            this.updatePhaseProgress(1, phase1Completed, 5);
            totalCompleted += phase1Completed;

            // Phase 2 (tasks 6-10)
            const phase2Completed = ['task6', 'task7', 'task8', 'task9', 'task10']
                .filter(id => tasks[id]).length;
            this.updatePhaseProgress(2, phase2Completed, 5);
            totalCompleted += phase2Completed;

            // Phase 3 (tasks 11-15)
            const phase3Completed = ['task11', 'task12', 'task13', 'task14', 'task15']
                .filter(id => tasks[id]).length;
            this.updatePhaseProgress(3, phase3Completed, 5);
            totalCompleted += phase3Completed;

            this.updateOverallProgress(totalCompleted);
        },

        updatePhaseProgress(phase, completed, total) {
            const percent = (completed / total) * 100;
            document.getElementById(`phase${phase}Progress`).style.width = `${percent}%`;
            document.getElementById(`phase${phase}Text`).textContent = `${completed}/${total} tasks`;
        },

        updateOverallProgress(completed) {
            const percent = Math.round((completed / 15) * 100);
            document.getElementById('progressPercent').textContent = `${percent}%`;
            
            // Update SVG ring
            const circumference = 283;
            const offset = circumference - (percent / 100) * circumference;
            document.getElementById('progressRingFill').style.strokeDashoffset = offset;
        },

        refresh() {
            IdeaInbox.populateSelects();
            this.loadProgress();
        }
    };

    // ========================================
    // Launch Checklist
    // ========================================
    const Checklist = {
        init() {
            const checklist = Store.getChecklist();
            const checkboxes = document.querySelectorAll('.checklist-check');
            
            checkboxes.forEach((checkbox, index) => {
                checkbox.checked = checklist[index] || false;
                checkbox.addEventListener('change', () => {
                    Store.saveChecklistItem(index, checkbox.checked);
                    this.updateSummary();
                });
            });

            this.updateSummary();
        },

        updateSummary() {
            const checkboxes = document.querySelectorAll('.checklist-check');
            const checked = document.querySelectorAll('.checklist-check:checked');
            const total = checkboxes.length;
            const completed = checked.length;

            document.getElementById('checklistCompleted').textContent = completed;
            
            const readyBadge = document.getElementById('launchReady');
            if (completed === total && total > 0) {
                readyBadge.classList.add('show');
            } else {
                readyBadge.classList.remove('show');
            }
        }
    };

    // ========================================
    // Revenue Tracker
    // ========================================
    const Revenue = {
        goalMrr: 10000,

        init() {
            document.getElementById('updateMrrBtn').addEventListener('click', () => {
                this.updateMrr();
            });

            document.getElementById('customerInput').addEventListener('change', (e) => {
                const customers = parseInt(e.target.value) || 0;
                const revenue = Store.getRevenue();
                Store.updateRevenue({ ...revenue, customers });
                this.refresh();
            });

            this.refresh();
        },

        updateMrr() {
            const input = document.getElementById('mrrInput');
            const mrr = parseInt(input.value) || 0;
            
            if (mrr < 0) {
                UI.toast('MRR cannot be negative');
                return;
            }

            const revenue = Store.getRevenue();
            Store.updateRevenue({ ...revenue, mrr });
            
            input.value = '';
            this.refresh();
            UI.toast('Revenue updated! 💰');
        },

        refresh() {
            const data = Store.getRevenue();
            
            // Update displays
            document.getElementById('mrrAmount').textContent = UI.formatCurrency(data.mrr);
            document.getElementById('customerCount').textContent = data.customers;
            document.getElementById('customerInput').value = data.customers || '';
            
            // Calculate ARPU
            const arpu = data.customers > 0 ? Math.round(data.mrr / data.customers) : 0;
            document.getElementById('arpu').textContent = `$${UI.formatCurrency(arpu)}`;
            
            // Goal progress
            const goalPercent = Math.min(100, Math.round((data.mrr / this.goalMrr) * 100));
            document.getElementById('goalProgress').textContent = `${goalPercent}%`;
            document.getElementById('goalPercent').textContent = `${goalPercent}%`;
            document.getElementById('goalFill').style.width = `${goalPercent}%`;
            
            // ETA calculation (rough estimate)
            const eta = document.getElementById('goalEta');
            if (data.mrr >= this.goalMrr) {
                eta.textContent = '🎉 Goal reached! You\'re a legend!';
            } else if (data.mrr === 0) {
                eta.textContent = 'Keep going! 💪';
            } else {
                eta.textContent = `${UI.formatCurrency(this.goalMrr - data.mrr)} to go!`;
            }
            
            // Update milestones
            this.updateMilestones(data.mrr);
            
            // Update history
            this.renderHistory(data.history);
        },

        updateMilestones(mrr) {
            const milestones = [100, 500, 1000, 5000, 10000];
            milestones.forEach(amount => {
                const el = document.getElementById(`milestone${amount}`);
                const container = el.closest('.milestone');
                
                if (mrr >= amount) {
                    el.textContent = 'Unlocked! 🎉';
                    container.classList.add('unlocked');
                } else {
                    el.textContent = 'Locked';
                    container.classList.remove('unlocked');
                }
            });
        },

        renderHistory(history) {
            const container = document.getElementById('historyList');
            
            if (history.length === 0) {
                container.innerHTML = '<div class="empty-state"><p class="empty-text">No history yet</p></div>';
                return;
            }

            container.innerHTML = history.slice(0, 10).map(item => `
                <div class="history-item">
                    <span class="history-date">${UI.formatDate(item.date)}</span>
                    <span class="history-amount">$${UI.formatCurrency(item.mrr)} MRR</span>
                </div>
            `).join('');
        }
    };

    // ========================================
    // Service Worker Registration
    // ========================================
    const SWManager = {
        init() {
            if ('serviceWorker' in navigator) {
                navigator.serviceWorker.register('sw.js')
                    .then(reg => console.log('SW registered:', reg))
                    .catch(err => console.log('SW registration failed:', err));
            }
        }
    };

    // ========================================
    // Initialize App
    // ========================================
    window.IdeaInbox = IdeaInbox;
    
    document.addEventListener('DOMContentLoaded', () => {
        ThemeManager.init();
        Navigation.init();
        IdeaInbox.init();
        Scoreboard.init();
        Plan.init();
        Checklist.init();
        Revenue.init();
        SWManager.init();
        
        // Populate selects initially
        IdeaInbox.populateSelects();
    });

})();

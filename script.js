// ===== GESTION DU FICHIER D'UPLOAD =====
document.addEventListener('DOMContentLoaded', function() {
    const fileInput = document.getElementById('fileInput');
    const fileName = document.getElementById('fileName');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const resultsSection = document.getElementById('resultsSection');
    
    // Gestion de l'upload de fichier
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                fileName.textContent = `Fichier sélectionné : ${file.name}`;
                fileName.style.color = '#16a34a';
                analyzeBtn.disabled = false;
            } else {
                fileName.textContent = 'Aucun fichier sélectionné';
                fileName.style.color = '#64748b';
                analyzeBtn.disabled = true;
            }
        });
    }
    
    // Gestion du bouton d'analyse
    if (analyzeBtn) {
        analyzeBtn.addEventListener('click', function() {
            startAnalysis();
        });
    }
    
    // Boutons de téléchargement
    const downloadCSV = document.getElementById('downloadCSV');
    const downloadReport = document.getElementById('downloadReport');
    
    if (downloadCSV) {
        downloadCSV.addEventListener('click', function() {
            downloadFile('csv');
        });
    }
    
    if (downloadReport) {
        downloadReport.addEventListener('click', function() {
            downloadFile('report');
        });
    }
});


// ===== FONCTION D'ANALYSE (simulation côté front) =====
function startAnalysis() {
    const steps = ['step1', 'step2', 'step3', 'step4'];
    let currentStep = 0;
    
    const analyzeBtn = document.getElementById('analyzeBtn');
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = 'Analyse en cours...';
    
    const interval = setInterval(function() {
        if (currentStep < steps.length) {
            const stepElement = document.getElementById(steps[currentStep]);
            const statusDiv = stepElement.querySelector('.step-status');
            
            statusDiv.textContent = '⏳ En cours...';
            statusDiv.style.color = '#f59e0b';
            
            setTimeout(function() {
                statusDiv.textContent = '✅ Terminé';
                statusDiv.style.color = '#16a34a';
                currentStep++;
                
                if (currentStep === steps.length) {
                    clearInterval(interval);
                    showResults();
                    analyzeBtn.textContent = 'Analyser un autre fichier';
                    analyzeBtn.disabled = false;
                }
            }, 1000);
        }
    }, 1500);
}


// ===== AFFICHAGE DES RÉSULTATS (page analyse) =====
function showResults() {
    const resultsSection = document.getElementById('resultsSection');
    
    if (resultsSection) {
        resultsSection.style.display = 'block';
        resultsSection.style.opacity = '0';
        setTimeout(() => {
            resultsSection.style.transition = 'opacity 0.5s ease';
            resultsSection.style.opacity = '1';
        }, 100);
        
        animateNumbers();
        displaySuspiciousActivities();
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}


// ===== ANIMATION DES CHIFFRES =====
function animateNumbers() {
    const totalPackets = document.getElementById('totalPackets');
    const suspiciousActivities = document.getElementById('suspiciousActivities');
    const uniqueIPs = document.getElementById('uniqueIPs');
    const bandwidth = document.getElementById('bandwidth');
    
    if (totalPackets) animateValue(totalPackets, 0, 15234, 1500);
    if (suspiciousActivities) animateValue(suspiciousActivities, 0, 2, 1500);
    if (uniqueIPs) animateValue(uniqueIPs, 0, 47, 1500);
    if (bandwidth) animateValue(bandwidth, 0, 234, 1500, ' MB');
}

function animateValue(element, start, end, duration, suffix = '') {
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(function() {
        current += increment;
        if (current >= end) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current) + suffix;
    }, 16);
}


// ===== AFFICHAGE DES ACTIVITÉS SUSPECTES (page analyse) =====
function displaySuspiciousActivities() {
    const suspiciousList = document.getElementById('suspiciousList');
    
    if (suspiciousList) {
        const activities = [
            {
                type: 'DDoS Attack Pattern',
                ip: '192.168.1.105',
                packets: 8947,
                severity: 'high'
            },
            {
                type: 'Data Exfiltration',
                ip: '10.0.2.78',
                volume: '2.3 GB',
                severity: 'high'
            }
        ];
        
        suspiciousList.innerHTML = activities.map(activity => `
            <div class="suspicious-activity" style="background-color: #fee2e2; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border-left: 4px solid #dc2626;">
                <h5 style="color: #dc2626; margin-bottom: 0.5rem;">🚨 ${activity.type}</h5>
                <p><strong>IP:</strong> ${activity.ip}</p>
                ${activity.packets ? `<p><strong>Paquets:</strong> ${activity.packets}</p>` : ''}
                ${activity.volume ? `<p><strong>Volume:</strong> ${activity.volume}</p>` : ''}
            </div>
        `).join('');
    }
}


// ===== TÉLÉCHARGEMENT DE FICHIERS (page analyse + résultats) =====
function downloadFile(type) {
    if (type === 'csv') {
        const csvContent = `Timestamp,Source IP,Destination IP,Protocol,Size,Status
14:23:15,192.168.1.105,10.0.0.1,TCP,1460,Suspicious
14:23:16,192.168.1.105,10.0.0.2,TCP,1460,Suspicious
14:23:17,10.0.2.78,185.220.101.45,HTTPS,65535,Suspicious
14:23:18,192.168.1.50,8.8.8.8,DNS,64,Normal
14:23:19,10.0.1.25,10.0.1.30,SSH,256,Normal`;
        
        downloadCSV(csvContent, 'network_analysis.csv');
    } else if (type === 'report') {
        const reportContent = `# Network Analysis Report

## Summary
- Total Packets Analyzed: 15,234
- Suspicious Activities: 2
- Unique IP Sources: 47
- Network Saturation: 89%

## Critical Findings

### Activity #1: DDoS Attack Pattern
- Source IP: 192.168.1.105
- Packets Sent: 8,947 in 10 minutes
- Status: CRITICAL

### Activity #2: Data Exfiltration
- Source IP: 10.0.2.78
- Data Volume: 2.3 GB
- Destination: 185.220.101.45 (External)
- Status: CRITICAL

## Recommendations
1. Block IP 192.168.1.105 immediately
2. Isolate workstation 10.0.2.78
3. Implement continuous monitoring`;
        
        downloadTextFile(reportContent, 'network_report.md');
    }
}

function downloadCSV(content, filename) {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

function downloadTextFile(content, filename) {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}


// ===== SMOOTH SCROLL POUR LA NAVIGATION (si ancres internes) =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});


// ===== ANIMATION AU SCROLL =====
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.addEventListener('DOMContentLoaded', function() {
    const elementsToAnimate = document.querySelectorAll('.card, .stat-box, .finding-card, .recommendation-item');
    elementsToAnimate.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        observer.observe(el);
    });
});


// ===== HIGHLIGHT DE LA NAVIGATION ACTIVE (pour la doc) =====
window.addEventListener('scroll', function() {
    const sections = document.querySelectorAll('.doc-section');
    const navLinks = document.querySelectorAll('.doc-nav a');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (window.pageYOffset >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.style.color = '';
        link.style.fontWeight = '';
        if (link.getAttribute('href') === '#' + current) {
            link.style.color = '#2563eb';
            link.style.fontWeight = '600';
        }
    });
});


// ===== CONSOLE MESSAGE =====
console.log('%c🔍 Network Analyzer - SAÉ 1.05', 'color: #2563eb; font-size: 20px; font-weight: bold;');
console.log('%cDéveloppé pour l\'analyse de trafic réseau', 'color: #64748b; font-size: 12px;');
console.log('%cBUT R&T - Semestre 1', 'color: #64748b; font-size: 12px;');


// ===== GRAPHIQUES POUR LA PAGE RÉSULTATS =====
async function dessinerGraphiquesResultats() {
    try {
        const reponse = await fetch('stats.json');
        if (!reponse.ok) throw new Error('stats.json introuvable');
        const donnees = await reponse.json();

        const loading = document.getElementById('loadingMessage');
        const results = document.getElementById('resultsContainer');
        if (loading) loading.style.display = 'none';
        if (results) results.style.display = 'block';

        // Trafic horaire
        const trafficCanvas = document.getElementById('trafficChart');
        if (trafficCanvas && window.Chart) {
            const ctxTraffic = trafficCanvas.getContext('2d');
            new Chart(ctxTraffic, {
                type: 'line',
                data: {
                    labels: donnees.heures,
                    datasets: [{
                        label: 'Paquets par heure',
                        data: donnees.trafic,
                        borderColor: '#2563eb',
                        backgroundColor: 'rgba(37, 99, 235, 0.15)',
                        fill: true,
                        tension: 0.3
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { display: true }
                    },
                    scales: {
                        x: { ticks: { color: '#0f172a' } },
                        y: { beginAtZero: true, ticks: { color: '#64748b' } }
                    }
                }
            });
        }

        // Protocoles
        const protocolCanvas = document.getElementById('protocolChart');
        if (protocolCanvas && window.Chart) {
            const ctxProt = protocolCanvas.getContext('2d');
            const labelsProt = ['TCP', 'UDP', 'ICMP', 'AUTRE'];

            new Chart(ctxProt, {
                type: 'pie',
                data: {
                    labels: labelsProt,
                    datasets: [{
                        data: donnees.protocoles,
                        backgroundColor: ['#e74c3c', '#2ecc71', '#f1c40f', '#3498db']
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { position: 'bottom' }
                    }
                }
            });
        }

        // Top IP
        const ipCanvas = document.getElementById('ipChart');
        if (ipCanvas && window.Chart) {
            const ctxIP = ipCanvas.getContext('2d');
            new Chart(ctxIP, {
                type: 'bar',
                data: {
                    labels: donnees.labels_ips,
                    datasets: [{
                        label: 'Nombre de paquets',
                        data: donnees.valeurs_ips,
                        backgroundColor: '#3498db'
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { position: 'top' }
                    },
                    scales: {
                        x: { ticks: { color: '#0f172a' } },
                        y: { beginAtZero: true, ticks: { color: '#64748b' } }
                    }
                }
            });
        }
    } catch (erreur) {
        console.error("Erreur lors du chargement de stats.json :", erreur);
    }
}

// On ne casse pas les autres onload : on ajoute un listener
window.addEventListener('load', dessinerGraphiquesResultats);

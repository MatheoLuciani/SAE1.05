// Variables globales
let uploadedFile = null;
let analysisResults = null;

// Éléments DOM
const fileInput = document.getElementById('fileInput');
const fileName = document.getElementById('fileName');
const analyzeBtn = document.getElementById('analyzeBtn');
const stepsSection = document.getElementById('stepsSection');

// Gestion de la sélection de fichier
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        uploadedFile = file;
        fileName.textContent = `Fichier sélectionné : ${file.name}`;
        fileName.classList.add('text-green-600', 'font-semibold');
        analyzeBtn.disabled = false;
    } else {
        uploadedFile = null;
        fileName.textContent = 'Aucun fichier sélectionné';
        fileName.classList.remove('text-green-600', 'font-semibold');
        analyzeBtn.disabled = true;
    }
});

// Gestion du bouton d'analyse
analyzeBtn.addEventListener('click', async () => {
    if (!uploadedFile) return;
    
    // Afficher la section des étapes
    stepsSection.classList.remove('hidden');
    
    // Désactiver le bouton pendant l'analyse
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = 'Analyse en cours...';
    
    try {
        // Étape 1 : Extraction
        await updateStep(1, 'progress');
        const fileContent = await readFileContent(uploadedFile);
        await sleep(1000);
        await updateStep(1, 'success');
        
        // Étape 2 : Analyse
        await updateStep(2, 'progress');
        const analysisData = analyzeNetworkData(fileContent);
        await sleep(1500);
        await updateStep(2, 'success');
        
        // Étape 3 : Export CSV
        await updateStep(3, 'progress');
        const csvData = generateCSV(analysisData);
        await sleep(1000);
        await updateStep(3, 'success');
        
        // Étape 4 : Résultats
        await updateStep(4, 'progress');
        analysisResults = analysisData;
        
        // Sauvegarder les résultats dans localStorage
        localStorage.setItem('analysisResults', JSON.stringify(analysisData));
        localStorage.setItem('csvData', csvData);
        
        await sleep(1000);
        await updateStep(4, 'success');
        
        // Redirection vers la page de résultats
        setTimeout(() => {
            window.location.href = 'resultats.html';
        }, 1500);
        
    } catch (error) {
        console.error('Erreur lors de l\'analyse:', error);
        alert('Erreur lors de l\'analyse du fichier. Veuillez vérifier le format du fichier.');
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = 'Lancer l\'analyse';
    }
});

// Fonction pour lire le contenu du fichier
function readFileContent(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = (e) => reject(e);
        reader.readAsText(file);
    });
}

// Fonction d'analyse des données réseau
function analyzeNetworkData(content) {
    const lines = content.split('\n');
    const packets = [];
    const ipPattern = /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g;
    
    // Compteurs pour les statistiques
    const ipCounter = {};
    const protocolCounter = {};
    const portCounter = {};
    
    lines.forEach((line, index) => {
        if (line.trim() === '') return;
        
        // Extraction des IPs
        const ips = line.match(ipPattern);
        if (ips && ips.length >= 2) {
            const sourceIP = ips[0];
            const destIP = ips[1];
            
            // Comptage des IPs sources
            ipCounter[sourceIP] = (ipCounter[sourceIP] || 0) + 1;
            
            // Extraction du protocole
            let protocol = 'Unknown';
            if (line.includes('TCP')) protocol = 'TCP';
            else if (line.includes('UDP')) protocol = 'UDP';
            else if (line.includes('ICMP')) protocol = 'ICMP';
            else if (line.includes('ARP')) protocol = 'ARP';
            
            protocolCounter[protocol] = (protocolCounter[protocol] || 0) + 1;
            
            // Extraction du port destination
            const portMatch = line.match(/\.(\d+):/);
            if (portMatch) {
                const port = portMatch[1];
                portCounter[port] = (portCounter[port] || 0) + 1;
            }
            
            packets.push({
                id: index + 1,
                timestamp: extractTimestamp(line),
                source: sourceIP,
                destination: destIP,
                protocol: protocol,
                size: extractPacketSize(line),
                rawLine: line
            });
        }
    });
    
    // Détection des anomalies
    const anomalies = detectAnomalies(ipCounter, portCounter, packets);
    
    return {
        packets: packets.slice(0, 1000), // Limiter à 1000 paquets pour les performances
        totalPackets: packets.length,
        ipStatistics: ipCounter,
        protocolStatistics: protocolCounter,
        portStatistics: portCounter,
        anomalies: anomalies,
        analysisDate: new Date().toISOString()
    };
}

// Extraction du timestamp
function extractTimestamp(line) {
    const timeMatch = line.match(/^\d{2}:\d{2}:\d{2}\.\d+/);
    return timeMatch ? timeMatch[0] : 'N/A';
}

// Extraction de la taille du paquet
function extractPacketSize(line) {
    const sizeMatch = line.match(/length (\d+)/);
    return sizeMatch ? parseInt(sizeMatch[1]) : 0;
}

// Détection des anomalies
function detectAnomalies(ipCounter, portCounter, packets) {
    const anomalies = [];
    
    // Détection de scan de ports (même source, multiples destinations)
    for (const [ip, count] of Object.entries(ipCounter)) {
        if (count > 100) {
            const destIPs = new Set(
                packets.filter(p => p.source === ip).map(p => p.destination)
            );
            
            if (destIPs.size > 20) {
                anomalies.push({
                    type: 'Port Scan',
                    severity: 'high',
                    source: ip,
                    description: `Activité suspecte détectée : ${count} paquets vers ${destIPs.size} destinations différentes`,
                    packetCount: count
                });
            }
        }
    }
    
    // Détection de flood (trop de paquets d'une même source)
    for (const [ip, count] of Object.entries(ipCounter)) {
        if (count > 500) {
            anomalies.push({
                type: 'Possible Flood/DDoS',
                severity: 'critical',
                source: ip,
                description: `Volume anormal de trafic : ${count} paquets depuis cette adresse`,
                packetCount: count
            });
        }
    }
    
    // Détection de ports suspects
    const suspiciousPorts = ['23', '3389', '445', '135', '139'];
    for (const port of suspiciousPorts) {
        if (portCounter[port] && portCounter[port] > 10) {
            anomalies.push({
                type: 'Suspicious Port',
                severity: 'medium',
                port: port,
                description: `Activité détectée sur le port ${port} (${portCounter[port]} connexions)`,
                packetCount: portCounter[port]
            });
        }
    }
    
    return anomalies;
}

// Génération du CSV
function generateCSV(data) {
    let csv = 'ID,Timestamp,Source IP,Destination IP,Protocol,Size\n';
    
    data.packets.forEach(packet => {
        csv += `${packet.id},"${packet.timestamp}","${packet.source}","${packet.destination}",${packet.protocol},${packet.size}\n`;
    });
    
    return csv;
}

// Mise à jour de l'état d'une étape
async function updateStep(stepNumber, status) {
    const step = document.getElementById(`step${stepNumber}`);
    const circle = step.querySelector('div');
    const statusText = step.querySelector('.step-status');
    
    // Réinitialiser les classes
    circle.classList.remove('bg-gray-200', 'text-gray-400', 'bg-blue-500', 'text-white', 'bg-green-500', 'animate-pulse');
    
    if (status === 'progress') {
        circle.classList.add('bg-blue-500', 'text-white', 'animate-pulse');
        statusText.textContent = '⏳ En cours...';
        statusText.classList.remove('text-gray-400', 'text-green-600');
        statusText.classList.add('text-blue-600');
    } else if (status === 'success') {
        circle.classList.add('bg-green-500', 'text-white');
        statusText.textContent = '✅ Terminé';
        statusText.classList.remove('text-gray-400', 'text-blue-600');
        statusText.classList.add('text-green-600');
    }
}

// Fonction utilitaire pour simuler un délai
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
import re
import json
from collections import Counter

def traiter_donnees_reseau(fichier_entree):
    print(f"Analyse du fichier : {fichier_entree}...")
    
    # Expressions régulières pour extraire les infos
    ip_pattern = r'(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})'
    
    ips_sources = []
    stats_protocoles = {"TCP": 0, "UDP": 0, "ICMP": 0, "AUTRE": 0}

    try:
        with open(fichier_entree, 'r') as f:
            for ligne in f:
                # 1. On cherche les adresses IP
                trouve_ips = re.findall(ip_pattern, ligne)
                if trouve_ips:
                    ips_sources.append(trouve_ips[0]) # On prend l'IP source
                
                # 2. On compte les protocoles
                if "TCP" in ligne.upper(): stats_protocoles["TCP"] += 1
                elif "UDP" in ligne.upper(): stats_protocoles["UDP"] += 1
                elif "ICMP" in ligne.upper(): stats_protocoles["ICMP"] += 1
                else: stats_protocoles["AUTRE"] += 1

        # 3. On prépare le Top 5 des IP les plus actives
        top_ips = Counter(ips_sources).most_common(5)
        
        # 4. On prépare l'objet final pour le site web
        donnees_finales = {
            "labels_protocoles": list(stats_protocoles.keys()),
            "valeurs_protocoles": list(stats_protocoles.values()),
            "labels_ips": [item[0] for item in top_ips],
            "valeurs_ips": [item[1] for item in top_ips]
        }

        # 5. On crée le fichier JSON (le fameux "pont")
        with open('stats.json', 'w') as f_json:
            json.dump(donnees_finales, f_json, indent=4)
            
        print("✅ Analyse terminée ! Le fichier 'stats.json' a été généré.")

    except FileNotFoundError:
        print("Erreur : Le fichier de données n'a pas été trouvé.")

# --- LANCEMENT DU SCRIPT ---
# Remplace 'capture.txt' par le nom de ton fichier tcpdump réel
traiter_donnees_reseau('capture.txt')
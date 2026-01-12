from collections import Counter
import re
import json


def traiter_donnees_reseau(fichier_entree: str) -> None:
    ip_pattern = r'(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})'
    ips_sources = []
    stats_protocoles = {"TCP": 0, "UDP": 0, "ICMP": 0, "AUTRE": 0}

    with open(fichier_entree, 'r', errors='ignore') as f:
        for ligne in f:
            trouve_ips = re.findall(ip_pattern, ligne)
            if trouve_ips:
                ips_sources.append(trouve_ips[0])

            upper = ligne.upper()
            if "TCP" in upper:
                stats_protocoles["TCP"] += 1
            elif "UDP" in upper:
                stats_protocoles["UDP"] += 1
            elif "ICMP" in upper:
                stats_protocoles["ICMP"] += 1
            else:
                stats_protocoles["AUTRE"] += 1

    top_ips = Counter(ips_sources).most_common(5)

    heures = [f"{h:02d}:00" for h in range(10)]
    total_paquets = len(ips_sources)
    valeur_par_point = total_paquets // 10 if total_paquets >= 10 else total_paquets
    trafic = [valeur_par_point for _ in range(10)]

    donnees_finales = {
        "heures": heures,
        "trafic": trafic,
        "protocoles": [
            stats_protocoles["TCP"],
            stats_protocoles["UDP"],
            stats_protocoles["ICMP"],
            stats_protocoles["AUTRE"],
        ],
        "labels_ips": [ip for ip, _ in top_ips],
        "valeurs_ips": [count for _, count in top_ips],
    }

    with open('stats.json', 'w', encoding='utf-8') as f_json:
        json.dump(donnees_finales, f_json, indent=4, ensure_ascii=False)


if __name__ == "__main__":
    # adapte "capture.txt" si ton fichier a un autre nom
    traiter_donnees_reseau("capture.txt")

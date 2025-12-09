Consignes pour la partie Power BI

1) Préparation des données
- Importer `data.json` ou charger un fichier CSV équivalent.
- Vérifier les types: Date -> date, Amount -> décimal, Category -> texte.
- Eventuellement créer une table de dates (calendar) pour les axes temporels.

2) Visualisations recommandées
- Carte KPI: somme totale des montants (format monétaire).
- Histogramme/bar chart: Somme de Montant par Catégorie (ordre décroissant).
- Camembert: répartition (%) par catégorie.
- Graphique en courbe: Somme de Montant par Date (agrégation par jour).
- Table: détails transaction par transaction avec total en bas.

3) Interprétation simple (à inclure dans le rapport)
- Points forts: quelles catégories consomment le plus (ex: Nourriture)
- Tendances temporelles: pics et creux sur le mois
- Recommandations: zones d'optimisation ou investigation

4) Export
- Exporter les graphiques ou prêter la page Power BI au format PDF pour la remise.


# Pipeline Jenkins (CI)

Le `Jenkinsfile` à la racine du dépôt automatise les vérifications et la construction des images Docker.

## Étapes exécutées

1. Récupération du dépôt avec `checkout scm`.
2. Installation des dépendances de développement Python et exécution de la suite pytest de `ai/ai-prediction-service`.
3. `mvn verify` pour Eureka, la passerelle et les quatre services Spring Boot.
4. Construction des sept images Docker avec le numéro de build Jenkins comme tag.
5. Publication des résultats JUnit et des rapports Maven dans Jenkins.

Les images restent sur l'agent Jenkins : cette première version ne les publie pas dans un registre et ne déploie rien sur Kubernetes.

## Prérequis de l'agent

Utiliser un agent Linux configuré avec l'étiquette Jenkins `linux-docker` et disposant de :

- Git;
- Java 21 et Maven 3.9 ou supérieur;
- Python 3.12, `venv` et `pip`;
- Docker CLI et accès à un moteur Docker.

L'agent doit pouvoir construire des images (`docker build`). Si Jenkins tourne dans un conteneur, donnez l'accès Docker à un agent dédié plutôt que d'exposer le socket Docker au job sans restriction.

## Créer le job

Dans Jenkins, créer un job **Pipeline** ou **Multibranch Pipeline**, connecter le dépôt Git et utiliser le `Jenkinsfile` à la racine comme définition Pipeline. Configurer un agent portant le label `linux-docker`. Le Pipeline démarre à chaque exécution du job; un webhook Git peut ensuite déclencher automatiquement les builds à chaque push.

## Étape suivante pour la livraison

Pour publier les images, ajouter un registre et stocker ses identifiants dans Jenkins Credentials. Pour activer le déploiement continu, ajouter et valider les manifestes Kubernetes sous `k8s/`, puis créer une étape de déploiement contrôlée vers le cluster cible. Cette configuration CI ne déploie pas automatiquement.

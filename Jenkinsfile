pipeline {
    agent { label 'linux-docker' }

    options {
        timestamps()
        disableConcurrentBuilds()
        timeout(time: 45, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Python checks') {
            steps {
                sh '''
                    set -eu
                    python3 -m venv .venv-ci
                    . .venv-ci/bin/activate
                    python -m pip install --upgrade pip
                    python -m pip install -r ai/ai-prediction-service/requirements-dev.txt
                    python -m pytest -q ai/ai-prediction-service/tests --junitxml=pytest-results.xml
                '''
            }
            post {
                always {
                    junit testResults: 'pytest-results.xml', allowEmptyResults: true
                }
            }
        }

        stage('Maven verification') {
            steps {
                sh '''
                    set -eu
                    mvn -B -ntp -f eureka-server/pom.xml verify
                    mvn -B -ntp -f backend/gateway/pom.xml verify
                    mvn -B -ntp -f backend/services/auth-service/pom.xml verify
                    mvn -B -ntp -f backend/services/analyse-depot/pom.xml verify
                    mvn -B -ntp -f backend/services/graphe-dependances/pom.xml verify
                    mvn -B -ntp -f backend/services/veille-vulnerabilites/pom.xml verify
                '''
            }
            post {
                always {
                    junit testResults: '**/target/surefire-reports/*.xml', allowEmptyResults: true
                }
            }
        }

        stage('Build Docker images') {
            steps {
                sh '''
                    set -eu
                    docker build -t "vulnexus/eureka-server:${BUILD_NUMBER}" eureka-server
                    docker build -t "vulnexus/api-gateway:${BUILD_NUMBER}" backend/gateway
                    docker build -t "vulnexus/auth-service:${BUILD_NUMBER}" backend/services/auth-service
                    docker build -t "vulnexus/analyse-depot:${BUILD_NUMBER}" backend/services/analyse-depot
                    docker build -t "vulnexus/graphe-dependances:${BUILD_NUMBER}" backend/services/graphe-dependances
                    docker build -t "vulnexus/veille-vulnerabilites:${BUILD_NUMBER}" backend/services/veille-vulnerabilites
                    docker build -t "vulnexus/risk-prediction:${BUILD_NUMBER}" ai/ai-prediction-service
                '''
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'pytest-results.xml, **/target/surefire-reports/*.xml', allowEmptyArchive: true
        }
    }
}

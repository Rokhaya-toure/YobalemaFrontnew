pipeline {
    agent any
    environment {
        // PATH = "C:\\Program Files\\nodejs;${env.PATH}"
        PATH = "C:\\nvm4w\\nodejs;${env.PATH}"
        IMAGE = 'rokhayatoure/yobalema-front:latest'
        CRANE = 'C:\\tools\\crane\\crane.exe'
        DOCKER_CONFIG = "${WORKSPACE}\\.docker"
    }
    stages {
        stage('Compiler') {
            steps {
                bat 'where npm'
                bat 'npm ci'
                bat 'npm run build'
            }
        }
        stage('Preparer') {
            steps {
                powershell '''
                    $ErrorActionPreference = "Stop"
                    if (Test-Path layer) { Remove-Item layer -Recurse -Force }
                    New-Item -ItemType Directory -Force layer/usr/share/nginx/html, layer/etc/nginx/conf.d | Out-Null
                    $index = Get-ChildItem dist -Recurse -Filter index.html | Select-Object -First 1
                    Copy-Item "$($index.DirectoryName)\\*" layer/usr/share/nginx/html -Recurse
                    Copy-Item nginx.conf layer/etc/nginx/conf.d/default.conf
                '''
                bat 'tar -cf layer.tar -C layer usr etc'
            }
        }
        stage('Publier image') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub', usernameVariable: 'U', passwordVariable: 'P')]) {
                    bat '@echo %P%| "%CRANE%" auth login index.docker.io -u %U% --password-stdin'
                    bat '"%CRANE%" append --platform linux/amd64 -b nginx:alpine -f layer.tar -t %IMAGE%'
                }
            }
        }
    }
    post {
        always {
            bat 'if exist .docker rmdir /s /q .docker'
        }
    }


            stage('Deployer') {
            steps {
                withCredentials([string(credentialsId: 'render-hook-front', variable: 'HOOK')]) {
                    bat 'curl -f -X POST "%HOOK%"'
                }
            }
        }
}
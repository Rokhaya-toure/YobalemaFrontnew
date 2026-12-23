
pipeline {
    agent any

    environment {
        PATH = "C:\\Program Files\\nodejs;${env.PATH}"
        IMAGE = 'rokhayatoure/yobalema-front:latest'
        CRANE = 'C:\\tools\\crane\\crane.exe'
        DOCKER_CONFIG = "${WORKSPACE}\\.docker"
    }

    stages {

        stage('Compiler') {
            steps {
                bat 'npm ci'
                bat 'npm run build'
            }
        }

        stage('Preparer') {
            steps {
                powershell '''
                    $ErrorActionPreference = "Stop"

                    if (Test-Path layer) {
                        Remove-Item layer -Recurse -Force
                    }

                    New-Item -ItemType Directory -Force `
                        layer/usr/share/nginx/html,
                        layer/etc/nginx/conf.d | Out-Null

                    $index = Get-ChildItem dist -Recurse -Filter index.html |
                        Select-Object -First 1

                    if (-not $index) {
                        throw "index.html introuvable dans dist"
                    }

                    Copy-Item "$($index.DirectoryName)\\*" `
                        layer/usr/share/nginx/html -Recurse -Force

                    Copy-Item nginx.conf `
                        layer/etc/nginx/conf.d/default.conf -Force
                '''

                bat 'tar -cf layer.tar -C layer usr etc'
            }
        }

        stage('Publier image') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub',
                        usernameVariable: 'U',
                        passwordVariable: 'P'
                    )
                ]) {
                    bat '''
                        @echo off
                        echo %P% | "%CRANE%" auth login index.docker.io -u %U% --password-stdin
                        if errorlevel 1 exit /b 1

                        "%CRANE%" append --platform linux/amd64 -b nginx:alpine -f layer.tar -t %IMAGE%
                        if errorlevel 1 exit /b 1
                    '''
                }
            }
        }
    }

    post {
        always {
            bat '''
                if exist .docker rmdir /s /q .docker
                if exist layer rmdir /s /q layer
                if exist layer.tar del /f /q layer.tar
            '''
        }
    }
}

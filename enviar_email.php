<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    // DEFINA O E-MAIL DE DESTINO FIXO AQUI
    $destinatario_final = "contato@seloforti.com.br"; 

    // Recebe e limpa os dados
    $nome = trim(htmlspecialchars($_POST["nome"]));
    $email = trim(htmlspecialchars($_POST["email"]));
    $assunto = trim(htmlspecialchars($_POST["assunto"]));
    $mensagem = trim(htmlspecialchars($_POST["mensagem"]));

    // Validação simples
    if (empty($nome) || empty($email) || empty($assunto) || empty($mensagem) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400 );
        echo json_encode(["status" => "error", "message" => "Erro: Por favor, preencha todos os campos corretamente."]);
        exit;
    }

    // Montagem do e-mail
    $titulo_email = "Nova Mensagem do Site: " . $assunto;
    $corpo_email = "Você recebeu uma nova mensagem do formulário de contato do site.\n\n" .
                   "Nome: " . $nome . "\n" .
                   "Email do Remetente: " . $email . "\n" .
                   "Assunto: " . $assunto . "\n\n" .
                   "Mensagem:\n" . $mensagem . "\n";
    $headers = "From: " . $nome . " <" . $email . ">\r\n" .
               "Reply-To: " . $email . "\r\n" .
               "Content-Type: text/plain; charset=utf-8\r\n" .
               "X-Mailer: PHP/" . phpversion();

    // Envio do e-mail
    if (mail($destinatario_final, $titulo_email, $corpo_email, $headers)) {
        http_response_code(200 );
        echo json_encode(["status" => "success", "message" => "Mensagem enviada com sucesso!"]);
    } else {
        http_response_code(500 );
        echo json_encode(["status" => "error", "message" => "Ocorreu um erro no servidor ao tentar enviar o e-mail."]);
    }

} else {
    http_response_code(405 );
    echo json_encode(["status" => "error", "message" => "Método não permitido."]);
}
?>

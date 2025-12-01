<?php
/*
============================================
⚙️ CONFIGURAÇÕES INICIAIS E ERROS
============================================
*/
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
// ============================================
// API COMPLETA - SISTEMA DE AUTENTICAÇÃO
// Aplicação no MySQL/phpMyAdmin
// ============================================

/*
============================================
🌐 CONFIGURAÇÃO DE CORS
============================================
*/
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, PUT, DELETE, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(200);
    exit();
}

/*
============================================
🗄️ CLASSE DE CONEXÃO COM O BANCO DE DADOS (MYSQL)
============================================
*/
class Database {
    private $host = "localhost";
    private $db_name = "sistema_auth";
    private $username = "root";  
    private $password = "";      
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $dsn = "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8mb4";
            $this->conn = new PDO($dsn, $this->username, $this->password);
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch(PDOException $e) {
            jsonResponse(false, "Erro de conexão: " . $e->getMessage(), null, 500);
        }
        return $this->conn;
    }
}
/*
============================================
🛠️ FUNÇÕES AUXILIARES
(Validação, formatação, resposta JSON, etc.)
============================================
*/
function jsonResponse($sucesso, $mensagem, $dados = null, $codigo = 200) {
    http_response_code($codigo);
    $response = [
        'sucesso' => $sucesso,
        'mensagem' => $mensagem
    ];
    
    if ($dados !== null) {
        $response = array_merge($response, $dados);
    }
    
    echo json_encode($response, JSON_UNESCAPED_UNICODE);
    exit();
}

function validarEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

function validarData($data) {
    $pattern = '/^(\d{2})\/(\d{2})\/(\d{4})$/';
    if (!preg_match($pattern, $data, $matches)) {
        return false;
    }
    
    $dia = (int)$matches[1];
    $mes = (int)$matches[2];
    $ano = (int)$matches[3];
    
    return checkdate($mes, $dia, $ano);
}

function converterData($data) {
    $partes = explode('/', $data);
    if (count($partes) === 3) {
        return $partes[2] . '-' . $partes[1] . '-' . $partes[0];
    }
    return $data;
}

function obterIP() {
    if (!empty($_SERVER['HTTP_CLIENT_IP'])) {
        return $_SERVER['HTTP_CLIENT_IP'];
    } elseif (!empty($_SERVER['HTTP_X_FORWARDED_FOR'])) {
        return $_SERVER['HTTP_X_FORWARDED_FOR'];
    } else {
        return $_SERVER['REMOTE_ADDR'];
    }
}

function obterUserAgent() {
    return $_SERVER['HTTP_USER_AGENT'] ?? 'Unknown';
}

function obterToken() {
    $headers = getallheaders();
    if (isset($headers['Authorization'])) {
        return str_replace('Bearer ', '', $headers['Authorization']);
    }
    return null;
}

function gerarToken() {
    return bin2hex(random_bytes(32));
}
/*
============================================
📌 ROTEAMENTO DA API
============================================
*/
$acao = $_GET['acao'] ?? 'home';
$metodo = $_SERVER['REQUEST_METHOD'];

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    jsonResponse(false, 'Erro ao conectar ao banco de dados', null, 500);
}
/*
============================================
🏠 ENDPOINT: HOME (informações sobre a API)
============================================
*/
if ($acao == 'home' || $acao == '') {
    jsonResponse(true, 'API de Autenticação', [
        'versao' => '2.0',
        'banco' => 'MySQL',
        'endpoints' => [
            'cadastro' => '?acao=cadastro (POST)',
            'login' => '?acao=login (POST)',
            'logout' => '?acao=logout (POST)',
            'perfil' => '?acao=perfil (GET)',
            'verificar_token' => '?acao=verificar_token (POST)',
            'atualizar_perfil' => '?acao=atualizar_perfil (PUT)',
            'excluir_conta' => '?acao=excluir_conta (DELETE)'
        ]
    ]);
}
/*
============================================
📝 ENDPOINT: CADASTRO DE USUÁRIO (POST)
============================================
*/
else if ($acao == 'cadastro') {
    if ($metodo !== 'POST') {
        jsonResponse(false, 'Método não permitido', null, 405);
    }
    
    $data = json_decode(file_get_contents("php://input"));
    
    if (empty($data->email) || empty($data->senha) || empty($data->nomeCompleto) || 
        empty($data->nomeUsuario) || empty($data->dataNascimento) || 
        empty($data->telefone) || empty($data->estado) || empty($data->cidade) ||
        empty($data->cep) || empty($data->endereco) || empty($data->numero)) {
        jsonResponse(false, 'Todos os campos obrigatórios devem ser preenchidos', null, 400);
    }
    
    if (!validarEmail($data->email)) {
        jsonResponse(false, 'Email inválido', null, 400);
    }
    
    if (strlen($data->senha) < 6) {
        jsonResponse(false, 'A senha deve ter pelo menos 6 caracteres', null, 400);
    }
    
    if (strlen($data->nomeUsuario) < 3) {
        jsonResponse(false, 'O nome de usuário deve ter pelo menos 3 caracteres', null, 400);
    }
    
    if (!validarData($data->dataNascimento)) {
        jsonResponse(false, 'Data de nascimento inválida', null, 400);
    }
    
    $dataNascimento = converterData($data->dataNascimento);
    $senhaHash = password_hash($data->senha, PASSWORD_BCRYPT);
    
    try {
        $query = "INSERT INTO usuarios (
                    email, senha_hash, nome_completo, nome_usuario, data_nascimento,
                    telefone, estado, cidade, cep, endereco, numero, referencia
                  ) VALUES (
                    :email, 
                    :senha_hash,
                    :nome_completo,
                    :nome_usuario,
                    :data_nascimento,
                    :telefone,
                    :estado,
                    :cidade,
                    :cep,
                    :endereco,
                    :numero,
                    :referencia
                  )";
        
        $stmt = $db->prepare($query);
        
        $stmt->bindParam(':email', $data->email);
        $stmt->bindParam(':senha_hash', $senhaHash);
        $stmt->bindParam(':nome_completo', $data->nomeCompleto);
        $stmt->bindParam(':nome_usuario', $data->nomeUsuario);
        $stmt->bindParam(':data_nascimento', $dataNascimento);
        $stmt->bindParam(':telefone', $data->telefone);
        $stmt->bindParam(':estado', $data->estado);
        $stmt->bindParam(':cidade', $data->cidade);
        $stmt->bindParam(':cep', $data->cep);
        $stmt->bindParam(':endereco', $data->endereco);
        $stmt->bindParam(':numero', $data->numero);
        
        $referencia = isset($data->referencia) ? $data->referencia : '';
        $stmt->bindParam(':referencia', $referencia);
        
        $stmt->execute();
        
        jsonResponse(true, 'Conta criada com sucesso!', null, 201);
        
    } catch (PDOException $e) {
        if ($e->getCode() == 23000) {
            if (strpos($e->getMessage(), 'email') !== false) {
                jsonResponse(false, 'Este email já está cadastrado', null, 400);
            } else if (strpos($e->getMessage(), 'nome_usuario') !== false) {
                jsonResponse(false, 'Este nome de usuário já está em uso', null, 400);
            }
        }
        
        error_log("Erro ao cadastrar: " . $e->getMessage());
        jsonResponse(false, 'Erro ao processar cadastro', null, 500);
    }
}
/*
============================================
🔐 ENDPOINT: LOGIN (POST)
============================================
*/
else if ($acao == 'login') {
    if ($metodo !== 'POST') {
        jsonResponse(false, 'Método não permitido', null, 405);
    }
    
    $data = json_decode(file_get_contents("php://input"));
    
    if (empty($data->email) || empty($data->senha)) {
        jsonResponse(false, 'Email e senha são obrigatórios', null, 400);
    }
    
    try {
        $ipAddress = obterIP();
        
        // Buscar usuário
        $query = "SELECT * FROM usuarios WHERE email = :email AND ativo = 1";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':email', $data->email);
        $stmt->execute();
        
        $usuario = $stmt->fetch();
        
        // Registrar tentativa de login
        $sucesso = false;
        if ($usuario && password_verify($data->senha, $usuario['senha_hash'])) {
            $sucesso = true;
        }
        
        $queryLog = "INSERT INTO tentativas_login (email_tentativa, ip_address, sucesso) 
                     VALUES (:email, :ip, :sucesso)";
        $stmtLog = $db->prepare($queryLog);
        $stmtLog->bindParam(':email', $data->email);
        $stmtLog->bindParam(':ip', $ipAddress);
        $stmtLog->bindParam(':sucesso', $sucesso, PDO::PARAM_BOOL);
        $stmtLog->execute();
        
        if (!$sucesso) {
            jsonResponse(false, 'Email ou senha incorretos', null, 401);
        }
        
        // Criar sessão
        $token = gerarToken();
        $dataExpiracao = date('Y-m-d H:i:s', strtotime('+7 days'));
        
        $querySessao = "INSERT INTO sessoes (usuario_id, token, data_expiracao) 
                        VALUES (:usuario_id, :token, :data_expiracao)";
        $stmtSessao = $db->prepare($querySessao);
        $stmtSessao->bindParam(':usuario_id', $usuario['id']);
        $stmtSessao->bindParam(':token', $token);
        $stmtSessao->bindParam(':data_expiracao', $dataExpiracao);
        $stmtSessao->execute();
        
        // Atualizar último login
        $queryUpdate = "UPDATE usuarios SET ultimo_login = NOW() WHERE id = :id";
        $stmtUpdate = $db->prepare($queryUpdate);
        $stmtUpdate->bindParam(':id', $usuario['id']);
        $stmtUpdate->execute();
        
        jsonResponse(
            true, 
            'Login realizado com sucesso', 
            [
                'usuarioId' => $usuario['id'],
                'token' => $token
            ], 
            200
        );
        
    } catch (PDOException $e) {
        error_log("Erro ao fazer login: " . $e->getMessage());
        jsonResponse(false, 'Erro ao processar login', null, 500);
    }
}
/*
============================================
🚪 ENDPOINT: LOGOUT (POST)
============================================
*/
else if ($acao == 'logout') {
    if ($metodo !== 'POST') {
        jsonResponse(false, 'Método não permitido', null, 405);
    }
    
    $data = json_decode(file_get_contents("php://input"));
    
    if (empty($data->token)) {
        jsonResponse(false, 'Token é obrigatório', null, 400);
    }
    
    try {
        $query = "UPDATE sessoes SET ativo = 0 WHERE token = :token";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':token', $data->token);
        $stmt->execute();
        
        jsonResponse(true, 'Logout realizado com sucesso', null, 200);
    } catch (PDOException $e) {
        error_log("Erro ao fazer logout: " . $e->getMessage());
        jsonResponse(false, 'Erro ao processar logout', null, 500);
    }
}
/*
============================================
🔍 ENDPOINT: VERIFICAR TOKEN (POST)
============================================
*/
else if ($acao == 'verificar_token') {
    if ($metodo !== 'POST') {
        jsonResponse(false, 'Método não permitido', null, 405);
    }
    
    $token = obterToken();
    
    if (!$token) {
        $data = json_decode(file_get_contents("php://input"));
        $token = $data->token ?? null;
    }
    
    if (!$token) {
        jsonResponse(false, 'Token não fornecido', null, 401);
    }
    
    try {
        $query = "SELECT s.*, u.email 
                  FROM sessoes s
                  JOIN usuarios u ON s.usuario_id = u.id
                  WHERE s.token = :token 
                    AND s.ativo = 1
                    AND s.data_expiracao > NOW()";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(':token', $token);
        $stmt->execute();
        
        $sessao = $stmt->fetch();
        
        if ($sessao) {
            jsonResponse(true, 'Token válido', ['email' => $sessao['email']], 200);
        } else {
            jsonResponse(false, 'Token inválido ou expirado', null, 401);
        }
    } catch (PDOException $e) {
        error_log("Erro ao verificar token: " . $e->getMessage());
        jsonResponse(false, 'Erro ao verificar token', null, 500);
    }
}
/*
============================================
👤 ENDPOINT: OBTER PERFIL DO USUÁRIO (GET)
============================================
*/
else if ($acao == 'perfil') {
    if ($metodo !== 'GET') {
        jsonResponse(false, 'Método não permitido', null, 405);
    }
    
    $token = obterToken();
    
    if (!$token) {
        jsonResponse(false, 'Token não fornecido', null, 401);
    }
    
    try {
        $query = "SELECT u.id, u.email, u.nome_completo, u.nome_usuario, 
                         u.data_nascimento, u.telefone, u.estado, u.cidade, 
                         u.cep, u.endereco, u.numero, u.referencia,
                         u.data_criacao, u.ultimo_login
                  FROM sessoes s
                  JOIN usuarios u ON s.usuario_id = u.id
                  WHERE s.token = :token 
                    AND s.ativo = 1
                    AND s.data_expiracao > NOW()";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(':token', $token);
        $stmt->execute();
        
        $usuario = $stmt->fetch();
        
        if (!$usuario) {
            jsonResponse(false, 'Sessão inválida ou expirada', null, 401);
        }
        
        jsonResponse(true, 'Perfil obtido com sucesso', ['usuario' => $usuario], 200);
    } catch (PDOException $e) {
        error_log("Erro ao buscar perfil: " . $e->getMessage());
        jsonResponse(false, 'Erro ao buscar perfil', null, 500);
    }
}
/*
============================================
✏️ ENDPOINT: ATUALIZAR PERFIL (PUT)
============================================
*/
else if ($acao == 'atualizar_perfil') {
    if ($metodo !== 'PUT') {
        jsonResponse(false, 'Método não permitido', null, 405);
    }
    
    $token = obterToken();
    
    if (!$token) {
        jsonResponse(false, 'Token não fornecido', null, 401);
    }
    
    $data = json_decode(file_get_contents("php://input"));
    
    try {
        $query = "SELECT usuario_id FROM sessoes 
                  WHERE token = :token 
                    AND ativo = 1
                    AND data_expiracao > NOW()";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(':token', $token);
        $stmt->execute();
        
        $sessao = $stmt->fetch();
        
        if (!$sessao) {
            jsonResponse(false, 'Sessão inválida ou expirada', null, 401);
        }
        
        $usuarioId = $sessao['usuario_id'];
        
        $query = "UPDATE usuarios SET 
                    nome_completo = :nome_completo,
                    nome_usuario = :nome_usuario,
                    telefone = :telefone,
                    data_nascimento = :data_nascimento,
                    endereco = :endereco,
                    numero = :numero,
                    cep = :cep,
                    cidade = :cidade,
                    estado = :estado,
                    referencia = :referencia
                  WHERE id = :id";
        
        $stmt = $db->prepare($query);
        
        $stmt->bindParam(':nome_completo', $data->nomeCompleto);
        $stmt->bindParam(':nome_usuario', $data->nomeUsuario);
        $stmt->bindParam(':telefone', $data->telefone);
        $stmt->bindParam(':data_nascimento', $data->dataNascimento);
        $stmt->bindParam(':endereco', $data->endereco);
        $stmt->bindParam(':numero', $data->numero);
        $stmt->bindParam(':cep', $data->cep);
        $stmt->bindParam(':cidade', $data->cidade);
        $stmt->bindParam(':estado', $data->estado);
        $stmt->bindParam(':referencia', $data->referencia);
        $stmt->bindParam(':id', $usuarioId);
        
        $stmt->execute();
        
        jsonResponse(true, 'Perfil atualizado com sucesso', null, 200);
        
    } catch (PDOException $e) {
        if ($e->getCode() == 23000) {
            if (strpos($e->getMessage(), 'nome_usuario') !== false) {
                jsonResponse(false, 'Este nome de usuário já está em uso', null, 400);
            }
        }
        
        error_log("Erro ao atualizar perfil: " . $e->getMessage());
        jsonResponse(false, 'Erro ao atualizar perfil', null, 500);
    }
}
/*
============================================
🗑️ ENDPOINT: EXCLUIR CONTA (DELETE)
============================================
*/
else if ($acao == 'excluir_conta') {
    if ($metodo !== 'DELETE') {
        jsonResponse(false, 'Método não permitido', null, 405);
    }
    
    $token = obterToken();
    
    if (!$token) {
        jsonResponse(false, 'Token não fornecido', null, 401);
    }
    
    $data = json_decode(file_get_contents("php://input"));
    
    if (empty($data->senha)) {
        jsonResponse(false, 'Senha é obrigatória para excluir a conta', null, 400);
    }
    
    try {
        $query = "SELECT u.id, u.senha_hash 
                  FROM sessoes s
                  JOIN usuarios u ON s.usuario_id = u.id
                  WHERE s.token = :token 
                    AND s.ativo = 1
                    AND s.data_expiracao > NOW()";
        
        $stmt = $db->prepare($query);
        $stmt->bindParam(':token', $token);
        $stmt->execute();
        
        $usuario = $stmt->fetch();
        
        if (!$usuario) {
            jsonResponse(false, 'Sessão inválida ou expirada', null, 401);
        }
        
        if (!password_verify($data->senha, $usuario['senha_hash'])) {
            jsonResponse(false, 'Senha incorreta', null, 401);
        }
        
        $query = "DELETE FROM usuarios WHERE id = :id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':id', $usuario['id']);
        $stmt->execute();
        
        jsonResponse(true, 'Conta excluída com sucesso', null, 200);
        
    } catch (PDOException $e) {
        error_log("Erro ao excluir conta: " . $e->getMessage());
        jsonResponse(false, 'Erro ao excluir conta: ' . $e->getMessage(), null, 500);
    }
}
/*
============================================
❌ ENDPOINT NÃO ENCONTRADO
============================================
*/
else {
    jsonResponse(false, 'Endpoint não encontrado', null, 404);
}

?>
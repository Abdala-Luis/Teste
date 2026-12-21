-- Project Master SQL
CREATE DATABASE IF NOT EXISTS `project_master` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE `project_master`;
SET NAMES utf8mb4;

-- ---------------------------------------------------------------------
-- MODULO 1: CREATE DE TABELAS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS core_utilizadores (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(160) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  telefone VARCHAR(30) NULL,
  cargo VARCHAR(100) NULL,
  departamento VARCHAR(100) NULL,
  foto_perfil MEDIUMTEXT NULL,
  senha_hash VARCHAR(100) NOT NULL,
  estado ENUM('ACTIVO','SUSPENSO') NOT NULL DEFAULT 'ACTIVO',
  idioma ENUM('pt','en') NOT NULL DEFAULT 'pt',
  email_verificado_em DATETIME NULL,
  KEY ix_core_utilizador_estado (estado, deletado_em),
  criado_em DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  actualizado_em DATETIME(6) NULL,
  deletado_em DATETIME NULL,
  criado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  actualizado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  deletado_por BIGINT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS core_papeis (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(60) NOT NULL UNIQUE,
  nome VARCHAR(100) NOT NULL,
  descricao VARCHAR(300) NULL,
  criado_em DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  actualizado_em DATETIME(6) NULL,
  deletado_em DATETIME NULL,
  criado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  actualizado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  deletado_por BIGINT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS core_permissoes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(100) NOT NULL UNIQUE,
  nome VARCHAR(120) NOT NULL,
  criado_em DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  actualizado_em DATETIME(6) NULL,
  deletado_em DATETIME NULL,
  criado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  actualizado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  deletado_por BIGINT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS core_utilizador_papeis (
  utilizador_id BIGINT UNSIGNED NOT NULL,
  papel_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (utilizador_id, papel_id),
  CONSTRAINT fk_core_up_u FOREIGN KEY (utilizador_id) REFERENCES core_utilizadores(id),
  CONSTRAINT fk_core_up_p FOREIGN KEY (papel_id) REFERENCES core_papeis(id),
  criado_em DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  actualizado_em DATETIME(6) NULL,
  deletado_em DATETIME NULL,
  criado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  actualizado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  deletado_por BIGINT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS core_papel_permissoes (
  papel_id BIGINT UNSIGNED NOT NULL,
  permissao_id BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (papel_id, permissao_id),
  CONSTRAINT fk_core_pp_p FOREIGN KEY (papel_id) REFERENCES core_papeis(id),
  CONSTRAINT fk_core_pp_a FOREIGN KEY (permissao_id) REFERENCES core_permissoes(id),
  criado_em DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  actualizado_em DATETIME(6) NULL,
  deletado_em DATETIME NULL,
  criado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  actualizado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  deletado_por BIGINT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS core_sessoes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  utilizador_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  refresh_hash CHAR(64) NULL,
  refresh_anterior_hash CHAR(64) NULL,
  refresh_expira_em DATETIME NULL,
  expira_em DATETIME NOT NULL,
  revogada_em DATETIME NULL,
  ip_origem VARCHAR(45) NULL,
  user_agent VARCHAR(500) NULL,
  navegador VARCHAR(120) NULL,
  dispositivo_id BIGINT UNSIGNED NULL,
  ultimo_acesso_em DATETIME NULL,
  CONSTRAINT fk_core_s_u FOREIGN KEY (utilizador_id) REFERENCES core_utilizadores(id),
  KEY ix_core_s_token (token_hash),
  criado_em DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  actualizado_em DATETIME(6) NULL,
  deletado_em DATETIME NULL,
  criado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  actualizado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  deletado_por BIGINT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS core_recuperacoes_senha (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  utilizador_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expira_em DATETIME NOT NULL,
  usado_em DATETIME NULL,
  CONSTRAINT fk_core_r_u FOREIGN KEY (utilizador_id) REFERENCES core_utilizadores(id),
  criado_em DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  actualizado_em DATETIME(6) NULL,
  deletado_em DATETIME NULL,
  criado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  actualizado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  deletado_por BIGINT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS core_verificacoes_email (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  utilizador_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  finalidade ENUM('EMAIL','DISPOSITIVO') NOT NULL,
  dispositivo_hash CHAR(64) NULL,
  navegador VARCHAR(120) NULL,
  ip_origem VARCHAR(45) NULL,
  expira_em DATETIME NOT NULL,
  usado_em DATETIME NULL,
  CONSTRAINT fk_core_ve_u FOREIGN KEY (utilizador_id) REFERENCES core_utilizadores(id),
  KEY ix_core_ve_user (utilizador_id, finalidade, usado_em),
  criado_em DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  actualizado_em DATETIME(6) NULL,
  deletado_em DATETIME NULL,
  criado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  actualizado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  deletado_por BIGINT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS core_dispositivos_confiaveis (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  utilizador_id BIGINT UNSIGNED NOT NULL,
  identificador_hash CHAR(64) NOT NULL,
  nome VARCHAR(160) NOT NULL,
  navegador VARCHAR(120) NULL,
  autorizado_em DATETIME NOT NULL,
  ultimo_acesso_em DATETIME NULL,
  expira_em DATETIME NOT NULL,
  revogado_em DATETIME NULL,
  UNIQUE KEY uq_core_dispositivo_hash (utilizador_id, identificador_hash),
  CONSTRAINT fk_core_d_u FOREIGN KEY (utilizador_id) REFERENCES core_utilizadores(id),
  KEY ix_core_d_user (utilizador_id, revogado_em, expira_em),
  criado_em DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  actualizado_em DATETIME(6) NULL,
  deletado_em DATETIME NULL,
  criado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  actualizado_por BIGINT UNSIGNED NOT NULL DEFAULT 0,
  deletado_por BIGINT UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ---------------------------------------------------------------------
-- MODULO 2: CREATE DE PROCEDURES
-- ---------------------------------------------------------------------

-- Autenticação sem sessão: configuração inicial, credenciais de login e recuperação de senha.
-- Os hashes (senha e tokens) são calculados na API; a BD nunca vê senhas nem tokens em claro.
SET NAMES utf8mb4;

DROP PROCEDURE IF EXISTS pro_gerenciar_autenticacao;
DELIMITER $$
CREATE PROCEDURE pro_gerenciar_autenticacao(
  IN p_accao VARCHAR(40), IN p_utilizador_id BIGINT UNSIGNED, IN p_id BIGINT UNSIGNED, IN p_dados JSON
)
SQL SECURITY DEFINER
BEGIN
  DECLARE v_email VARCHAR(254) DEFAULT LOWER(TRIM(JSON_VALUE(p_dados, '$.email')));
  DECLARE v_senha_hash VARCHAR(100) DEFAULT JSON_VALUE(p_dados, '$.senhaHash');
  DECLARE v_token_hash CHAR(64) DEFAULT JSON_VALUE(p_dados, '$.tokenHash');
  DECLARE v_validade INT UNSIGNED DEFAULT IFNULL(JSON_VALUE(p_dados, '$.validadeMin' RETURNING UNSIGNED), 30);
  DECLARE v_id BIGINT UNSIGNED;
  DECLARE v_papel BIGINT UNSIGNED;
  DECLARE v_nome_actual VARCHAR(160);
  DECLARE v_email_actual VARCHAR(254);
  DECLARE v_idioma VARCHAR(5);
  DECLARE v_tentativas INT DEFAULT 0;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;

  CASE
  -- Dados para validar o login (a API compara o hash). Contas eliminadas não existem para o login.
  WHEN p_accao = 'CREDENCIAIS' THEN
    SELECT id, nome, email, senha_hash, estado, idioma, email_verificado_em FROM core_utilizadores WHERE email = v_email AND deletado_em IS NULL;

  -- Novo pedido de recuperação: invalida os anteriores ainda por usar.
  -- Sem conta activa não devolve nada (a API responde igual, para não revelar contas).
  WHEN p_accao = 'RECUPERACAO_CRIAR' THEN
    SELECT id INTO v_id FROM core_utilizadores WHERE email = v_email AND estado = 'ACTIVO' AND deletado_em IS NULL;
    IF v_id IS NOT NULL THEN
      IF IFNULL(v_token_hash, '') = '' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VALIDACAO_FALHOU'; END IF;
      START TRANSACTION;
      UPDATE core_recuperacoes_senha SET usado_em = UTC_TIMESTAMP() WHERE utilizador_id = v_id AND usado_em IS NULL;
      INSERT INTO core_recuperacoes_senha (utilizador_id, token_hash, expira_em)
      VALUES (v_id, v_token_hash, DATE_ADD(UTC_TIMESTAMP(), INTERVAL v_validade MINUTE));
      COMMIT;
      SELECT u.id AS utilizador_id, u.nome, u.email, u.idioma FROM core_utilizadores u WHERE u.id = v_id;
    END IF;

  WHEN p_accao = 'RECUPERACAO_CRIAR_ID' THEN
    SELECT id INTO v_id FROM core_utilizadores WHERE id = p_utilizador_id AND estado = 'ACTIVO' AND deletado_em IS NULL;
    IF v_id IS NOT NULL THEN
      IF IFNULL(v_token_hash, '') = '' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VALIDACAO_FALHOU'; END IF;
      START TRANSACTION;
      UPDATE core_recuperacoes_senha SET usado_em = UTC_TIMESTAMP() WHERE utilizador_id = v_id AND usado_em IS NULL;
      INSERT INTO core_recuperacoes_senha (utilizador_id, token_hash, expira_em)
      VALUES (v_id, v_token_hash, DATE_ADD(UTC_TIMESTAMP(), INTERVAL v_validade MINUTE));
      COMMIT;
      SELECT u.id AS utilizador_id, u.nome, u.email, u.idioma FROM core_utilizadores u WHERE u.id = v_id;
    END IF;

  -- Define a nova senha com um token válido e termina todas as sessões da conta.
  WHEN p_accao = 'RECUPERACAO_CONSUMIR' THEN
    IF IFNULL(v_token_hash, '') = '' OR IFNULL(v_senha_hash, '') = '' THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'RECUPERACAO_INVALIDA';
    END IF;
    SELECT r.utilizador_id INTO v_id
      FROM core_recuperacoes_senha r
      JOIN core_utilizadores u ON u.id = r.utilizador_id AND u.estado = 'ACTIVO' AND u.deletado_em IS NULL
     WHERE r.token_hash = v_token_hash AND r.usado_em IS NULL AND r.expira_em > UTC_TIMESTAMP();
    IF v_id IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'RECUPERACAO_INVALIDA'; END IF;
    START TRANSACTION;
    UPDATE core_utilizadores SET senha_hash = v_senha_hash WHERE id = v_id;
    UPDATE core_recuperacoes_senha SET usado_em = UTC_TIMESTAMP() WHERE utilizador_id = v_id AND usado_em IS NULL;
    UPDATE core_sessoes SET revogada_em = UTC_TIMESTAMP(), refresh_hash = NULL, actualizado_em = UTC_TIMESTAMP(),
      actualizado_por = v_id
     WHERE utilizador_id = v_id AND revogada_em IS NULL;
    UPDATE core_dispositivos_confiaveis SET revogado_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP(), actualizado_por = v_id
     WHERE utilizador_id = v_id AND revogado_em IS NULL;
    COMMIT;
    SELECT v_id AS utilizador_id;

  WHEN p_accao = 'VERIFICACAO_CRIAR' THEN
    IF p_utilizador_id IS NULL THEN
      SELECT id, nome, email, idioma INTO v_id, v_nome_actual, v_email_actual, v_idioma
        FROM core_utilizadores WHERE email = v_email AND estado = 'ACTIVO' AND deletado_em IS NULL LIMIT 1;
    ELSE
      SELECT id, nome, email, idioma INTO v_id, v_nome_actual, v_email_actual, v_idioma
        FROM core_utilizadores WHERE id = p_utilizador_id AND estado = 'ACTIVO' AND deletado_em IS NULL LIMIT 1;
    END IF;
    IF v_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM core_utilizadores WHERE id = v_id AND email_verificado_em IS NOT NULL) THEN
      SELECT COUNT(*) INTO v_tentativas FROM core_verificacoes_email
       WHERE utilizador_id = v_id AND finalidade = 'EMAIL' AND criado_em > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 HOUR);
      IF v_tentativas >= 5 OR EXISTS (SELECT 1 FROM core_verificacoes_email WHERE utilizador_id = v_id AND finalidade = 'EMAIL'
          AND usado_em IS NULL AND criado_em > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 60 SECOND)) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'LIMITE_VERIFICACAO';
      END IF;
      IF IFNULL(v_token_hash, '') = '' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VALIDACAO_FALHOU'; END IF;
      START TRANSACTION;
      UPDATE core_verificacoes_email SET usado_em = UTC_TIMESTAMP()
       WHERE utilizador_id = v_id AND finalidade = 'EMAIL' AND usado_em IS NULL;
      INSERT INTO core_verificacoes_email (utilizador_id, token_hash, finalidade, expira_em, criado_por)
      VALUES (v_id, v_token_hash, 'EMAIL', DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 MINUTE), v_id);
      COMMIT;
      SELECT v_id AS utilizador_id, v_nome_actual AS nome, v_email_actual AS email, v_idioma AS idioma;
    END IF;

  WHEN p_accao = 'VERIFICACAO_CONSUMIR' THEN
    IF IFNULL(v_token_hash, '') = '' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VERIFICACAO_INVALIDA'; END IF;
    SELECT utilizador_id INTO v_id FROM core_verificacoes_email
     WHERE token_hash = v_token_hash AND finalidade = 'EMAIL' AND usado_em IS NULL AND expira_em > UTC_TIMESTAMP() LIMIT 1;
    IF v_id IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VERIFICACAO_INVALIDA'; END IF;
    START TRANSACTION;
    UPDATE core_utilizadores SET email_verificado_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP(), actualizado_por = v_id WHERE id = v_id;
    UPDATE core_verificacoes_email SET usado_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP(), actualizado_por = v_id
     WHERE token_hash = v_token_hash;
    COMMIT;
    SELECT v_id AS utilizador_id;

  ELSE
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ACCAO_INVALIDA';
  END CASE;
END$$
DELIMITER ;


-- Sessões com access token curto e refresh token rotativo. Tokens em claro nunca são persistidos.
SET NAMES utf8mb4;
DROP PROCEDURE IF EXISTS pro_gerenciar_sessao;
DELIMITER $$
CREATE PROCEDURE pro_gerenciar_sessao(
  IN p_accao VARCHAR(40), IN p_utilizador_id BIGINT UNSIGNED, IN p_id BIGINT UNSIGNED, IN p_dados JSON
)
SQL SECURITY DEFINER
BEGIN
  DECLARE v_jti_hash CHAR(64) DEFAULT JSON_VALUE(p_dados, '$.jtiHash');
  DECLARE v_refresh_hash CHAR(64) DEFAULT JSON_VALUE(p_dados, '$.refreshHash');
  DECLARE v_refresh_anterior CHAR(64);
  DECLARE v_refresh_novo CHAR(64) DEFAULT JSON_VALUE(p_dados, '$.refreshNovoHash');
  DECLARE v_jti_novo CHAR(64) DEFAULT JSON_VALUE(p_dados, '$.jtiNovoHash');
  DECLARE v_duracao INT UNSIGNED DEFAULT IFNULL(JSON_VALUE(p_dados, '$.refreshDuracaoSeg' RETURNING UNSIGNED), 2592000);
  DECLARE v_id BIGINT UNSIGNED;
  DECLARE v_user BIGINT UNSIGNED;
  DECLARE v_expira DATETIME;
  DECLARE v_revogada DATETIME;
  DECLARE v_ip VARCHAR(45) DEFAULT NULLIF(JSON_VALUE(p_dados, '$.ip'), '');
  DECLARE v_agent VARCHAR(500) DEFAULT NULLIF(JSON_VALUE(p_dados, '$.userAgent'), '');
  DECLARE v_browser VARCHAR(120) DEFAULT NULLIF(JSON_VALUE(p_dados, '$.navegador'), '');
  DECLARE v_dispositivo BIGINT UNSIGNED DEFAULT JSON_VALUE(p_dados, '$.dispositivoId' RETURNING UNSIGNED);
  DECLARE v_token_hash CHAR(64) DEFAULT JSON_VALUE(p_dados, '$.tokenHash');
  DECLARE v_device_hash CHAR(64) DEFAULT JSON_VALUE(p_dados, '$.deviceHash');
  DECLARE v_confiar TINYINT DEFAULT JSON_VALUE(p_dados, '$.confiar' RETURNING UNSIGNED);
  DECLARE v_nome VARCHAR(160);
  DECLARE v_email VARCHAR(254);
  DECLARE v_idioma VARCHAR(5);
  DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;

  CASE
  WHEN p_accao = 'CRIAR_DISPOSITIVO' THEN
    IF IFNULL(v_jti_hash, '') = '' OR IFNULL(v_refresh_hash, '') = '' OR IFNULL(v_token_hash, '') = ''
       OR IFNULL(v_device_hash, '') = '' OR v_confiar IS NULL OR v_confiar NOT IN (0, 1) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VERIFICACAO_INVALIDA';
    END IF;
    START TRANSACTION;
    SELECT ve.utilizador_id, u.nome, u.email, u.idioma INTO v_user, v_nome, v_email, v_idioma
      FROM core_verificacoes_email ve
      JOIN core_utilizadores u ON u.id = ve.utilizador_id
     WHERE ve.token_hash = v_token_hash AND ve.dispositivo_hash = v_device_hash AND ve.finalidade = 'DISPOSITIVO'
       AND ve.usado_em IS NULL AND ve.expira_em > UTC_TIMESTAMP()
       AND u.estado = 'ACTIVO' AND u.deletado_em IS NULL AND u.email_verificado_em IS NOT NULL
     LIMIT 1 FOR UPDATE;
    IF v_user IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VERIFICACAO_INVALIDA'; END IF;

    IF v_confiar = 1 THEN
      SELECT id INTO v_dispositivo FROM core_dispositivos_confiaveis
       WHERE utilizador_id = v_user AND identificador_hash = v_device_hash LIMIT 1 FOR UPDATE;
      IF v_dispositivo IS NULL THEN
        INSERT INTO core_dispositivos_confiaveis (utilizador_id, identificador_hash, nome, navegador,
          autorizado_em, ultimo_acesso_em, expira_em, criado_por)
        SELECT v_user, ve.dispositivo_hash, COALESCE(NULLIF(ve.navegador, ''), 'Dispositivo'),
          ve.navegador, UTC_TIMESTAMP(), UTC_TIMESTAMP(), DATE_ADD(UTC_TIMESTAMP(), INTERVAL 90 DAY),
          v_user
          FROM core_verificacoes_email ve WHERE ve.token_hash = v_token_hash;
        SET v_dispositivo = LAST_INSERT_ID();
      ELSE
        UPDATE core_dispositivos_confiaveis d
        JOIN core_verificacoes_email ve ON ve.token_hash = v_token_hash
           SET d.revogado_em = NULL, d.autorizado_em = UTC_TIMESTAMP(), d.ultimo_acesso_em = UTC_TIMESTAMP(),
               d.expira_em = DATE_ADD(UTC_TIMESTAMP(), INTERVAL 90 DAY), d.navegador = ve.navegador,
               d.actualizado_em = UTC_TIMESTAMP(), d.actualizado_por = v_user
         WHERE d.utilizador_id = v_user AND d.identificador_hash = v_device_hash;
      END IF;
    ELSE
      SET v_dispositivo = NULL;
    END IF;

    UPDATE core_verificacoes_email SET usado_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP(), actualizado_por = v_user
     WHERE utilizador_id = v_user AND dispositivo_hash = v_device_hash AND finalidade = 'DISPOSITIVO' AND usado_em IS NULL;

    INSERT INTO core_sessoes (utilizador_id, token_hash, refresh_hash, refresh_expira_em, expira_em,
      ip_origem, user_agent, navegador, dispositivo_id, ultimo_acesso_em, criado_por)
    VALUES (v_user, v_jti_hash, v_refresh_hash, DATE_ADD(UTC_TIMESTAMP(), INTERVAL v_duracao SECOND),
      DATE_ADD(UTC_TIMESTAMP(), INTERVAL v_duracao SECOND), v_ip, v_agent, v_browser, v_dispositivo,
      UTC_TIMESTAMP(), v_user);
    SET v_id = LAST_INSERT_ID();
    COMMIT;
    SELECT v_id AS id, v_user AS utilizador_id, v_nome AS nome, v_email AS email, v_idioma AS idioma, v_dispositivo AS dispositivo_id;

  WHEN p_accao = 'CRIAR' THEN
    IF IFNULL(v_jti_hash, '') = '' OR IFNULL(v_refresh_hash, '') = '' THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VALIDACAO_FALHOU';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM core_utilizadores WHERE id = p_utilizador_id AND estado = 'ACTIVO' AND deletado_em IS NULL AND email_verificado_em IS NOT NULL) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'EMAIL_NAO_VERIFICADO';
    END IF;
    START TRANSACTION;
    INSERT INTO core_sessoes (utilizador_id, token_hash, refresh_hash, refresh_expira_em, expira_em,
      ip_origem, user_agent, navegador, dispositivo_id, ultimo_acesso_em, criado_por)
    VALUES (p_utilizador_id, v_jti_hash, v_refresh_hash, DATE_ADD(UTC_TIMESTAMP(), INTERVAL v_duracao SECOND),
      DATE_ADD(UTC_TIMESTAMP(), INTERVAL v_duracao SECOND), v_ip, v_agent, v_browser, v_dispositivo, UTC_TIMESTAMP(), p_utilizador_id);
    SET v_id = LAST_INSERT_ID();
    COMMIT;
    SELECT v_id AS id;

  WHEN p_accao = 'VALIDAR' THEN
    IF IFNULL(v_jti_hash, '') = '' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'NAO_AUTENTICADO'; END IF;
    SELECT s.id
      FROM core_sessoes s JOIN core_utilizadores u ON u.id = s.utilizador_id
     WHERE s.utilizador_id = p_utilizador_id AND s.token_hash = v_jti_hash
       AND s.revogada_em IS NULL AND s.expira_em > UTC_TIMESTAMP()
       AND u.estado = 'ACTIVO' AND u.deletado_em IS NULL AND u.email_verificado_em IS NOT NULL;
    UPDATE core_sessoes SET ultimo_acesso_em = UTC_TIMESTAMP()
     WHERE utilizador_id = p_utilizador_id AND token_hash = v_jti_hash AND revogada_em IS NULL AND expira_em > UTC_TIMESTAMP();

  WHEN p_accao = 'RENOVAR' THEN
    IF IFNULL(v_refresh_hash, '') = '' OR IFNULL(v_refresh_novo, '') = '' OR IFNULL(v_jti_novo, '') = '' THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'SESSAO_INVALIDA';
    END IF;
    START TRANSACTION;
    SELECT id, utilizador_id, refresh_anterior_hash INTO v_id, v_user, v_refresh_anterior
      FROM core_sessoes WHERE refresh_hash = v_refresh_hash AND revogada_em IS NULL
        AND refresh_expira_em > UTC_TIMESTAMP() AND expira_em > UTC_TIMESTAMP() LIMIT 1 FOR UPDATE;
    IF v_id IS NULL THEN
      SELECT id INTO v_id FROM core_sessoes WHERE refresh_anterior_hash = v_refresh_hash AND revogada_em IS NULL LIMIT 1 FOR UPDATE;
      IF v_id IS NOT NULL THEN
        UPDATE core_sessoes SET revogada_em = UTC_TIMESTAMP(), refresh_hash = NULL, actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id
         WHERE id = v_id;
        COMMIT;
      ELSE
        ROLLBACK;
      END IF;
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'SESSAO_INVALIDA';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM core_utilizadores WHERE id = v_user AND estado = 'ACTIVO' AND deletado_em IS NULL AND email_verificado_em IS NOT NULL) THEN
      UPDATE core_sessoes SET revogada_em = UTC_TIMESTAMP(), refresh_hash = NULL WHERE id = v_id;
      COMMIT;
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'SESSAO_INVALIDA';
    END IF;
    UPDATE core_sessoes SET token_hash = v_jti_novo, refresh_anterior_hash = refresh_hash,
      refresh_hash = v_refresh_novo, refresh_expira_em = DATE_ADD(UTC_TIMESTAMP(), INTERVAL v_duracao SECOND),
      expira_em = DATE_ADD(UTC_TIMESTAMP(), INTERVAL v_duracao SECOND), ultimo_acesso_em = UTC_TIMESTAMP(),
      ip_origem = v_ip, user_agent = v_agent, navegador = v_browser,
      actualizado_em = UTC_TIMESTAMP(), actualizado_por = v_user
     WHERE id = v_id;
    COMMIT;
    SELECT v_user AS utilizador_id, v_id AS id;

  WHEN p_accao = 'LISTAR' THEN
    SELECT id, navegador, ip_origem, criado_em AS criado_em, ultimo_acesso_em,
      expira_em, revogada_em, (token_hash = v_jti_hash) AS actual
      FROM core_sessoes
     WHERE utilizador_id = p_utilizador_id AND revogada_em IS NULL AND expira_em > UTC_TIMESTAMP()
     ORDER BY actual DESC, ultimo_acesso_em DESC, id DESC;

  WHEN p_accao = 'REVOGAR' THEN
    IF p_id IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VALIDACAO_FALHOU'; END IF;
    START TRANSACTION;
    UPDATE core_sessoes SET revogada_em = UTC_TIMESTAMP(), refresh_hash = NULL, actualizado_em = UTC_TIMESTAMP(),
      actualizado_por = p_utilizador_id
     WHERE id = p_id AND utilizador_id = p_utilizador_id AND revogada_em IS NULL;
    SET v_id = ROW_COUNT();
    COMMIT;
    SELECT v_id AS terminadas;

  WHEN p_accao = 'REVOGAR_OUTRAS' THEN
    IF IFNULL(v_jti_hash, '') = '' THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'NAO_AUTENTICADO'; END IF;
    START TRANSACTION;
    UPDATE core_sessoes SET revogada_em = UTC_TIMESTAMP(), refresh_hash = NULL, actualizado_em = UTC_TIMESTAMP(),
      actualizado_por = p_utilizador_id
     WHERE utilizador_id = p_utilizador_id AND token_hash <> v_jti_hash AND revogada_em IS NULL;
    SET v_id = ROW_COUNT();
    COMMIT;
    SELECT v_id AS terminadas;

  WHEN p_accao = 'TERMINAR' THEN
    START TRANSACTION;
    UPDATE core_sessoes SET revogada_em = UTC_TIMESTAMP(), refresh_hash = NULL, actualizado_em = UTC_TIMESTAMP(),
      actualizado_por = p_utilizador_id
     WHERE utilizador_id = p_utilizador_id AND token_hash = v_jti_hash AND revogada_em IS NULL;
    SET v_id = ROW_COUNT();
    COMMIT;
    SELECT v_id AS terminadas;

  ELSE
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ACCAO_INVALIDA';
  END CASE;
END$$
DELIMITER ;


-- Papéis (perfis) e o catálogo de permissões. Ler exige roles.read; alterar exige roles.write.
-- para que exista sempre acesso de administração. Eliminação lógica (deletado_em).
SET NAMES utf8mb4;

DROP PROCEDURE IF EXISTS pro_gerenciar_papel;
DELIMITER $$
CREATE PROCEDURE pro_gerenciar_papel(
  IN p_accao VARCHAR(40), IN p_utilizador_id BIGINT UNSIGNED, IN p_id BIGINT UNSIGNED, IN p_dados JSON
)
SQL SECURITY DEFINER
BEGIN
  DECLARE v_codigo VARCHAR(100) DEFAULT LOWER(TRIM(JSON_VALUE(p_dados, '$.codigo')));
  DECLARE v_nome VARCHAR(150) DEFAULT TRIM(JSON_VALUE(p_dados, '$.nome'));
  DECLARE v_descricao VARCHAR(400) DEFAULT NULLIF(TRIM(JSON_VALUE(p_dados, '$.descricao')), '');
  DECLARE v_permissoes JSON DEFAULT JSON_EXTRACT(p_dados, '$.permissoes');
  DECLARE v_busca VARCHAR(102) DEFAULT NULLIF(CONCAT('%', TRIM(IFNULL(JSON_VALUE(p_dados, '$.busca'), '')), '%'), '%%');
  DECLARE v_f_tipo VARCHAR(20) DEFAULT NULLIF(JSON_VALUE(p_dados, '$.filtroTipo'), '');
  DECLARE v_f_permissao VARCHAR(100) DEFAULT NULLIF(JSON_VALUE(p_dados, '$.filtroPermissao'), '');
  DECLARE v_limite INT UNSIGNED DEFAULT IFNULL(JSON_VALUE(p_dados, '$.limite' RETURNING UNSIGNED), 20);
  DECLARE v_desloc INT UNSIGNED DEFAULT IFNULL(JSON_VALUE(p_dados, '$.deslocamento' RETURNING UNSIGNED), 0);
  DECLARE v_id BIGINT UNSIGNED;
  DECLARE v_sistema TINYINT DEFAULT 0;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;

  IF p_id IS NOT NULL THEN
    SELECT id, (codigo = 'administrator') INTO v_id, v_sistema FROM core_papeis WHERE id = p_id AND deletado_em IS NULL;
  END IF;

  CASE
  -- Lista paginada. filtroTipo: SISTEMA | PERSONALIZADO; filtroPermissao: código de uma permissão.
  WHEN p_accao = 'LISTAR' THEN
    IF (v_f_tipo IS NOT NULL AND v_f_tipo NOT IN ('SISTEMA', 'PERSONALIZADO')) OR v_limite NOT BETWEEN 1 AND 100 THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VALIDACAO_FALHOU';
    END IF;
    SELECT r.id, r.codigo, r.nome, r.descricao, (r.codigo = 'administrator') AS sistema, r.criado_em, r.actualizado_em,
           (SELECT COUNT(*) FROM core_utilizador_papeis up JOIN core_utilizadores u ON u.id = up.utilizador_id AND u.deletado_em IS NULL
             WHERE up.papel_id = r.id) AS total_utilizadores,
           (SELECT IFNULL(JSON_ARRAYAGG(pe.codigo), JSON_ARRAY()) FROM core_papel_permissoes pp JOIN core_permissoes pe ON pe.id = pp.permissao_id
             WHERE pp.papel_id = r.id) AS permissoes,
           COUNT(*) OVER () AS total
      FROM core_papeis r
     WHERE r.deletado_em IS NULL
       AND (v_busca IS NULL OR r.nome LIKE v_busca OR r.codigo LIKE v_busca OR r.descricao LIKE v_busca)
       AND (v_f_tipo IS NULL OR (r.codigo = 'administrator') = IF(v_f_tipo = 'SISTEMA', 1, 0))
       AND (v_f_permissao IS NULL OR EXISTS (
             SELECT 1 FROM core_papel_permissoes pp JOIN core_permissoes pe ON pe.id = pp.permissao_id
              WHERE pp.papel_id = r.id AND pe.codigo = v_f_permissao))
     ORDER BY (r.codigo = 'administrator') DESC, r.nome, r.id
     LIMIT v_limite OFFSET v_desloc;

  -- Papéis activos para escolher no formulário de utilizador.
  WHEN p_accao = 'OPCOES' THEN
    SELECT id, codigo, nome, (codigo = 'administrator') AS sistema FROM core_papeis WHERE deletado_em IS NULL ORDER BY (codigo = 'administrator') DESC, nome;

  WHEN p_accao = 'CATALOGO_PERMISSOES' THEN
    SELECT codigo, nome FROM core_permissoes ORDER BY codigo;

  WHEN p_accao = 'AUDITORIA_OBTER' THEN
    SELECT r.id, r.codigo, r.nome, r.descricao, (r.codigo = 'administrator') AS sistema, r.deletado_em,
      (SELECT IFNULL(JSON_ARRAYAGG(pe.codigo), JSON_ARRAY()) FROM core_papel_permissoes pp
        JOIN core_permissoes pe ON pe.id = pp.permissao_id WHERE pp.papel_id = r.id) AS permissoes
      FROM core_papeis r WHERE r.id = p_id;

  WHEN p_accao IN ('CRIAR', 'ACTUALIZAR') THEN
    IF p_accao = 'ACTUALIZAR' AND v_id IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PAPEL_NAO_ENCONTRADO'; END IF;
    IF CHAR_LENGTH(IFNULL(v_nome, '')) NOT BETWEEN 2 AND 100
       OR CHAR_LENGTH(IFNULL(v_descricao, '')) > 300
       OR (p_accao = 'CRIAR' AND NOT REGEXP_LIKE(IFNULL(v_codigo, ''), '^[a-z][a-z0-9_.-]{2,59}$')) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VALIDACAO_FALHOU';
    END IF;
    -- As permissões de um papel de sistema são fixas: não podem vir no pedido.
    IF p_accao = 'ACTUALIZAR' AND IFNULL(v_sistema, 0) = 1 AND v_permissoes IS NOT NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PAPEL_SISTEMA';
    END IF;
    IF NOT (p_accao = 'ACTUALIZAR' AND IFNULL(v_sistema, 0) = 1) THEN
      IF v_permissoes IS NULL OR JSON_TYPE(v_permissoes) <> 'ARRAY' OR JSON_LENGTH(v_permissoes) = 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PERMISSOES_OBRIGATORIAS';
      END IF;
      IF EXISTS (SELECT 1 FROM JSON_TABLE(v_permissoes, '$[*]' COLUMNS (codigo VARCHAR(100) COLLATE utf8mb4_0900_ai_ci PATH '$')) j
                   LEFT JOIN core_permissoes pe ON pe.codigo = j.codigo WHERE pe.id IS NULL) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PERMISSAO_INVALIDA';
      END IF;
    END IF;
    IF p_accao = 'CRIAR' AND EXISTS (SELECT 1 FROM core_papeis WHERE codigo = v_codigo) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'CODIGO_EM_USO';
    END IF;
    IF EXISTS (SELECT 1 FROM core_papeis WHERE nome = v_nome AND deletado_em IS NULL AND id <> IFNULL(p_id, 0)) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'NOME_EM_USO';
    END IF;
    START TRANSACTION;
    IF p_accao = 'CRIAR' THEN
      INSERT INTO core_papeis (codigo, nome, descricao, criado_por)
      VALUES (v_codigo, v_nome, v_descricao, p_utilizador_id);
      SET v_id = LAST_INSERT_ID();
    ELSE
      UPDATE core_papeis SET nome = v_nome, descricao = v_descricao, actualizado_em = UTC_TIMESTAMP(),
        actualizado_por = p_utilizador_id WHERE id = v_id;
    END IF;
    IF v_permissoes IS NOT NULL THEN
      DELETE FROM core_papel_permissoes WHERE papel_id = v_id;
      INSERT INTO core_papel_permissoes (papel_id, permissao_id)
      SELECT DISTINCT v_id, pe.id
        FROM JSON_TABLE(v_permissoes, '$[*]' COLUMNS (codigo VARCHAR(100) COLLATE utf8mb4_0900_ai_ci PATH '$')) j
        JOIN core_permissoes pe ON pe.codigo = j.codigo;
    END IF;
    COMMIT;
    SELECT v_id AS id;

  -- Eliminação lógica. Só papéis personalizados e sem utilizadores (não eliminados) associados.
  WHEN p_accao = 'ELIMINAR' THEN
    IF v_id IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PAPEL_NAO_ENCONTRADO'; END IF;
    IF v_sistema = 1 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PAPEL_SISTEMA'; END IF;
    IF EXISTS (SELECT 1 FROM core_utilizador_papeis up JOIN core_utilizadores u ON u.id = up.utilizador_id AND u.deletado_em IS NULL
                WHERE up.papel_id = v_id) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PAPEL_EM_USO';
    END IF;
    START TRANSACTION;
    UPDATE core_papeis SET deletado_em = UTC_TIMESTAMP(), deletado_por = p_utilizador_id,
      actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id WHERE id = v_id;
    -- Utilizadores eliminados deixam de apontar para este papel.
    DELETE FROM core_utilizador_papeis WHERE papel_id = v_id;
    COMMIT;
    SELECT v_id AS id;

  ELSE
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ACCAO_INVALIDA';
  END CASE;
END$$
DELIMITER ;


-- Gestão de utilizadores (administração). Ler exige users.read; alterar exige users.write.
-- Estados: ACTIVO e SUSPENSO; deletado_em marca a eliminação lógica (o registo mantém-se).
-- Cada utilizador tem no máximo um papel (core_utilizador_papeis); papelId = 0 significa "sem papel".
SET NAMES utf8mb4;

DROP PROCEDURE IF EXISTS pro_gerenciar_utilizador;
DELIMITER $$
CREATE PROCEDURE pro_gerenciar_utilizador(
  IN p_accao VARCHAR(40), IN p_utilizador_id BIGINT UNSIGNED, IN p_id BIGINT UNSIGNED, IN p_dados JSON
)
SQL SECURITY DEFINER
BEGIN
  -- Dados do registo
  DECLARE v_nome VARCHAR(200) DEFAULT TRIM(JSON_VALUE(p_dados, '$.nome'));
  DECLARE v_email VARCHAR(300) DEFAULT LOWER(TRIM(JSON_VALUE(p_dados, '$.email')));
  DECLARE v_telefone VARCHAR(60) DEFAULT NULLIF(TRIM(JSON_VALUE(p_dados, '$.telefone')), '');
  DECLARE v_cargo VARCHAR(200) DEFAULT NULLIF(TRIM(JSON_VALUE(p_dados, '$.cargo')), '');
  DECLARE v_departamento VARCHAR(200) DEFAULT NULLIF(TRIM(JSON_VALUE(p_dados, '$.departamento')), '');
  DECLARE v_estado VARCHAR(20) DEFAULT JSON_VALUE(p_dados, '$.estado');
  DECLARE v_papel BIGINT UNSIGNED DEFAULT IFNULL(JSON_VALUE(p_dados, '$.papelId' RETURNING UNSIGNED), 0);
  DECLARE v_senha_hash VARCHAR(100) DEFAULT JSON_VALUE(p_dados, '$.senhaHash');
  DECLARE v_idioma VARCHAR(5) DEFAULT JSON_VALUE(p_dados, '$.idioma');
  DECLARE v_foto LONGTEXT DEFAULT JSON_UNQUOTE(JSON_EXTRACT(p_dados, '$.fotoPerfil'));
  DECLARE v_jti_hash CHAR(64) DEFAULT JSON_VALUE(p_dados, '$.jtiHash');
  -- Filtros e paginação
  DECLARE v_busca VARCHAR(102) DEFAULT NULLIF(CONCAT('%', TRIM(IFNULL(JSON_VALUE(p_dados, '$.busca'), '')), '%'), '%%');
  DECLARE v_f_estado VARCHAR(20) DEFAULT NULLIF(JSON_VALUE(p_dados, '$.filtroEstado'), '');
  DECLARE v_f_eliminado VARCHAR(5) DEFAULT IFNULL(JSON_VALUE(p_dados, '$.filtroEliminado'), 'TODOS');
  DECLARE v_f_papel BIGINT DEFAULT JSON_VALUE(p_dados, '$.filtroPapelId' RETURNING SIGNED);
  DECLARE v_f_departamento VARCHAR(100) DEFAULT NULLIF(TRIM(JSON_VALUE(p_dados, '$.filtroDepartamento')), '');
  DECLARE v_ordem VARCHAR(20) DEFAULT IFNULL(JSON_VALUE(p_dados, '$.ordem'), 'NOME');
  DECLARE v_limite INT UNSIGNED DEFAULT IFNULL(JSON_VALUE(p_dados, '$.limite' RETURNING UNSIGNED), 20);
  DECLARE v_desloc INT UNSIGNED DEFAULT IFNULL(JSON_VALUE(p_dados, '$.deslocamento' RETURNING UNSIGNED), 0);
  -- Estado actual do registo alvo
  DECLARE v_id BIGINT UNSIGNED;
  DECLARE v_estado_actual VARCHAR(20);
  DECLARE v_eliminado DATETIME;
  DECLARE v_email_actual VARCHAR(254);
  DECLARE v_papel_actual BIGINT UNSIGNED;
  DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;

  -- Registo alvo (para as acções com p_id).
  IF p_id IS NOT NULL THEN
    SELECT id, estado, deletado_em, email INTO v_id, v_estado_actual, v_eliminado, v_email_actual
      FROM core_utilizadores WHERE id = p_id;
    SELECT IFNULL((SELECT r.id FROM core_utilizador_papeis up JOIN core_papeis r ON r.id = up.papel_id AND r.deletado_em IS NULL
                    WHERE up.utilizador_id = p_id ORDER BY r.id LIMIT 1), 0) INTO v_papel_actual;
  END IF;

  CASE
  -- Contadores para o topo da página.
  WHEN p_accao = 'RESUMO' THEN
    SELECT IFNULL(SUM(deletado_em IS NULL), 0) AS total,
           IFNULL(SUM(deletado_em IS NULL AND estado = 'ACTIVO'), 0) AS activos,
           IFNULL(SUM(deletado_em IS NULL AND estado = 'SUSPENSO'), 0) AS suspensos,
           IFNULL(SUM(deletado_em IS NULL AND NOT EXISTS (SELECT 1 FROM core_sessoes s WHERE s.utilizador_id = core_utilizadores.id)), 0) AS nunca_entraram,
           IFNULL(SUM(deletado_em IS NOT NULL), 0) AS eliminados
      FROM core_utilizadores;

  -- Lista paginada. Estado e eliminação são filtros independentes.
  -- filtroPapelId: id do papel, 0 = sem papel, omisso = todos. ordem: NOME | RECENTES | ACESSO.
  -- `total` (COUNT OVER) é o número de registos com os filtros, antes da paginação.
  WHEN p_accao = 'LISTAR' THEN
    IF v_f_estado IS NOT NULL AND v_f_estado NOT IN ('ACTIVO', 'SUSPENSO')
       OR v_f_eliminado NOT IN ('SIM', 'NAO', 'TODOS')
       OR v_ordem NOT IN ('NOME', 'RECENTES', 'ACESSO') OR v_limite NOT BETWEEN 1 AND 100 THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VALIDACAO_FALHOU';
    END IF;
    SELECT u.id, u.nome, u.email, u.telefone, u.cargo, u.departamento, u.estado, u.idioma,
           u.criado_em, u.actualizado_em, (SELECT MAX(s.criado_em) FROM core_sessoes s WHERE s.utilizador_id = u.id) AS ultimo_acesso_em, u.deletado_em AS eliminado_em,
           r.id AS papel_id, r.nome AS papel_nome,
           COUNT(*) OVER () AS total
      FROM core_utilizadores u
      LEFT JOIN core_utilizador_papeis up ON up.utilizador_id = u.id
       AND up.papel_id = (SELECT MIN(x.papel_id) FROM core_utilizador_papeis x JOIN core_papeis xr ON xr.id = x.papel_id AND xr.deletado_em IS NULL
                           WHERE x.utilizador_id = u.id)
      LEFT JOIN core_papeis r ON r.id = up.papel_id
     WHERE (v_f_eliminado = 'TODOS'
         OR (v_f_eliminado = 'SIM' AND u.deletado_em IS NOT NULL)
         OR (v_f_eliminado = 'NAO' AND u.deletado_em IS NULL))
       AND (v_f_estado IS NULL OR u.estado = v_f_estado)
       AND (v_busca IS NULL OR u.nome LIKE v_busca OR u.email LIKE v_busca OR u.telefone LIKE v_busca
            OR u.cargo LIKE v_busca OR u.departamento LIKE v_busca)
       AND (v_f_departamento IS NULL OR u.departamento = v_f_departamento)
       AND (v_f_papel IS NULL OR (v_f_papel = 0 AND r.id IS NULL) OR r.id = v_f_papel)
     ORDER BY
       CASE WHEN v_ordem = 'RECENTES' THEN u.criado_em END DESC,
       CASE WHEN v_ordem = 'ACESSO' THEN (SELECT MAX(s.criado_em) FROM core_sessoes s WHERE s.utilizador_id = u.id) END DESC,
       u.nome, u.id
     LIMIT v_limite OFFSET v_desloc;

  -- Departamentos em uso (para o filtro).
  WHEN p_accao = 'DEPARTAMENTOS' THEN
    SELECT DISTINCT departamento FROM core_utilizadores
     WHERE deletado_em IS NULL AND departamento IS NOT NULL ORDER BY departamento;

  WHEN p_accao = 'OBTER' THEN
    IF v_id IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'UTILIZADOR_NAO_ENCONTRADO'; END IF;
    SELECT u.id, u.nome, u.email, u.telefone, u.cargo, u.departamento, u.estado, u.idioma,
           u.criado_em, u.actualizado_em, (SELECT MAX(s.criado_em) FROM core_sessoes s WHERE s.utilizador_id = u.id) AS ultimo_acesso_em, u.deletado_em AS eliminado_em,
           NULLIF(v_papel_actual, 0) AS papel_id, (SELECT nome FROM core_papeis WHERE id = v_papel_actual) AS papel_nome
      FROM core_utilizadores u WHERE u.id = p_id;

  WHEN p_accao = 'AUDITORIA_OBTER' THEN
    SELECT u.id, u.nome, u.email, u.telefone, u.cargo, u.departamento, u.estado, u.idioma,
           u.email_verificado_em, u.criado_em, u.actualizado_em, u.deletado_em AS eliminado_em,
           (SELECT r.nome FROM core_utilizador_papeis up JOIN core_papeis r ON r.id = up.papel_id
             WHERE up.utilizador_id = u.id ORDER BY r.id LIMIT 1) AS papel
      FROM core_utilizadores u WHERE u.id = COALESCE(p_id, p_utilizador_id);

  -- Dados pessoais e permissões da própria conta autenticada.
  WHEN p_accao = 'EU' THEN
    SELECT u.id, u.nome, u.email, u.telefone, u.cargo, u.departamento, u.foto_perfil, u.estado, u.idioma,
           u.criado_em, u.actualizado_em, (SELECT MAX(s.criado_em) FROM core_sessoes s WHERE s.utilizador_id = u.id) AS ultimo_acesso_em,
           (SELECT GROUP_CONCAT(r.nome ORDER BY r.nome SEPARATOR ', ')
              FROM core_utilizador_papeis up JOIN core_papeis r ON r.id = up.papel_id AND r.deletado_em IS NULL
             WHERE up.utilizador_id = u.id) AS papeis
      FROM core_utilizadores u WHERE u.id = p_utilizador_id AND u.deletado_em IS NULL;

  WHEN p_accao = 'PERMISSOES' THEN
    SELECT DISTINCT pe.codigo, pe.nome
      FROM core_utilizador_papeis up
      JOIN core_papeis r ON r.id = up.papel_id AND r.deletado_em IS NULL
      JOIN core_papel_permissoes pp ON pp.papel_id = r.id
      JOIN core_permissoes pe ON pe.id = pp.permissao_id
     WHERE up.utilizador_id = p_utilizador_id
     ORDER BY pe.codigo;

  WHEN p_accao = 'ACTUALIZAR_CONTA' THEN
    IF p_utilizador_id IS NULL OR NOT EXISTS (SELECT 1 FROM core_utilizadores WHERE id = p_utilizador_id AND deletado_em IS NULL)
       OR CHAR_LENGTH(IFNULL(v_nome, '')) NOT BETWEEN 2 AND 160
       OR (v_telefone IS NOT NULL AND NOT REGEXP_LIKE(v_telefone, '^[+]?[0-9][0-9 ]{6,19}$'))
       OR (v_idioma IS NOT NULL AND v_idioma NOT IN ('pt', 'en')) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VALIDACAO_FALHOU';
    END IF;
    -- Cargo e departamento não são alterados aqui: só o administrador os define (ACTUALIZAR).
    START TRANSACTION;
    UPDATE core_utilizadores
       SET nome = v_nome, telefone = v_telefone,
           foto_perfil = COALESCE(v_foto, foto_perfil), idioma = IFNULL(v_idioma, idioma),
           actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id
     WHERE id = p_utilizador_id;
    COMMIT;
    SELECT p_utilizador_id AS id;

  WHEN p_accao = 'SENHA_HASH' THEN
    SELECT senha_hash FROM core_utilizadores WHERE id = p_utilizador_id AND deletado_em IS NULL;

  WHEN p_accao = 'SENHA_ALTERAR' THEN
    IF p_utilizador_id IS NULL OR IFNULL(v_senha_hash, '') = '' THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VALIDACAO_FALHOU';
    END IF;
    START TRANSACTION;
    UPDATE core_utilizadores SET senha_hash = v_senha_hash, actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id WHERE id = p_utilizador_id AND deletado_em IS NULL;
    UPDATE core_sessoes SET revogada_em = UTC_TIMESTAMP(), refresh_hash = NULL, actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id
     WHERE utilizador_id = p_utilizador_id AND revogada_em IS NULL;
    UPDATE core_dispositivos_confiaveis SET revogado_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id
     WHERE utilizador_id = p_utilizador_id AND revogado_em IS NULL;
    UPDATE core_recuperacoes_senha SET usado_em = UTC_TIMESTAMP() WHERE utilizador_id = p_utilizador_id AND usado_em IS NULL;
    COMMIT;
    SELECT p_utilizador_id AS id;

  WHEN p_accao IN ('CRIAR', 'ACTUALIZAR') THEN
    IF p_accao = 'ACTUALIZAR' AND (v_id IS NULL OR v_eliminado IS NOT NULL) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'UTILIZADOR_NAO_ENCONTRADO';
    END IF;
    IF CHAR_LENGTH(IFNULL(v_nome, '')) NOT BETWEEN 2 AND 160
       OR CHAR_LENGTH(IFNULL(v_email, '')) NOT BETWEEN 5 AND 254
       OR NOT REGEXP_LIKE(v_email, '^[^@ ]+@[^@ ]+[.][^@ ]{2,}$')
       OR (v_telefone IS NOT NULL AND NOT REGEXP_LIKE(v_telefone, '^[+]?[0-9][0-9 ]{6,19}$'))
       OR CHAR_LENGTH(IFNULL(v_cargo, '')) > 100
       OR CHAR_LENGTH(IFNULL(v_departamento, '')) > 100
       OR (p_accao = 'CRIAR' AND IFNULL(v_senha_hash, '') = '')
       OR (p_accao = 'CRIAR' AND IFNULL(v_estado, 'ACTIVO') NOT IN ('ACTIVO', 'SUSPENSO')) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VALIDACAO_FALHOU';
    END IF;
    IF EXISTS (SELECT 1 FROM core_utilizadores WHERE email = v_email AND id <> IFNULL(p_id, 0)) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'EMAIL_EM_USO';
    END IF;
    IF v_papel > 0 AND NOT EXISTS (SELECT 1 FROM core_papeis WHERE id = v_papel AND deletado_em IS NULL) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'PAPEL_NAO_ENCONTRADO';
    END IF;
    -- Ninguém altera o próprio papel (evita perder o acesso de administração por engano).
    IF p_accao = 'ACTUALIZAR' AND p_id = p_utilizador_id AND v_papel <> v_papel_actual THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'UTILIZADOR_PROPRIO';
    END IF;
    START TRANSACTION;
    IF p_accao = 'CRIAR' THEN
      INSERT INTO core_utilizadores (nome, email, telefone, cargo, departamento, senha_hash, estado, criado_por)
      VALUES (v_nome, v_email, v_telefone, v_cargo, v_departamento, v_senha_hash, IFNULL(v_estado, 'ACTIVO'), p_utilizador_id);
      SET v_id = LAST_INSERT_ID();
    ELSE
      UPDATE core_utilizadores
         SET email_verificado_em = IF(v_email_actual <> v_email, NULL, email_verificado_em),
             nome = v_nome, email = v_email, telefone = v_telefone, cargo = v_cargo, departamento = v_departamento,
             actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id
       WHERE id = v_id;
      IF v_email_actual <> v_email THEN
        UPDATE core_sessoes SET revogada_em = UTC_TIMESTAMP(), refresh_hash = NULL, actualizado_em = UTC_TIMESTAMP(),
          actualizado_por = p_utilizador_id
         WHERE utilizador_id = v_id AND revogada_em IS NULL;
        UPDATE core_dispositivos_confiaveis SET revogado_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP(),
          actualizado_por = p_utilizador_id
         WHERE utilizador_id = v_id AND revogado_em IS NULL;
        UPDATE core_verificacoes_email SET usado_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id
         WHERE utilizador_id = v_id AND usado_em IS NULL;
      END IF;
      DELETE FROM core_utilizador_papeis WHERE utilizador_id = v_id;
    END IF;
    IF v_papel > 0 THEN
      INSERT INTO core_utilizador_papeis (utilizador_id, papel_id) VALUES (v_id, v_papel);
    END IF;
    COMMIT;
    SELECT v_id AS id;

  -- Suspender ou reactivar. Uma suspensão termina logo as sessões abertas.
  WHEN p_accao = 'ESTADO' THEN
    IF v_id IS NULL OR v_eliminado IS NOT NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'UTILIZADOR_NAO_ENCONTRADO'; END IF;
    IF IFNULL(v_estado, '') NOT IN ('ACTIVO', 'SUSPENSO') THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ESTADO_INVALIDO'; END IF;
    IF p_id = p_utilizador_id THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'UTILIZADOR_PROPRIO'; END IF;
    IF v_estado = v_estado_actual THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ESTADO_INALTERADO'; END IF;
    START TRANSACTION;
    UPDATE core_utilizadores SET estado = v_estado, actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id WHERE id = v_id;
    IF v_estado = 'SUSPENSO' THEN
      UPDATE core_sessoes SET revogada_em = UTC_TIMESTAMP(), refresh_hash = NULL, actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id
       WHERE utilizador_id = v_id AND revogada_em IS NULL;
      UPDATE core_dispositivos_confiaveis SET revogado_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id
       WHERE utilizador_id = v_id AND revogado_em IS NULL;
    END IF;
    COMMIT;
    SELECT v_id AS id, v_estado AS estado;

  -- Eliminação lógica: o registo fica, sem acesso, e o email volta a poder ser usado.
  WHEN p_accao = 'ELIMINAR' THEN
    IF v_id IS NULL OR v_eliminado IS NOT NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'UTILIZADOR_NAO_ENCONTRADO'; END IF;
    IF p_id = p_utilizador_id THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'UTILIZADOR_PROPRIO'; END IF;
    START TRANSACTION;
    UPDATE core_utilizadores SET deletado_em = UTC_TIMESTAMP(), estado = 'SUSPENSO',
      deletado_por = p_utilizador_id, actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id WHERE id = v_id;
    UPDATE core_sessoes SET revogada_em = UTC_TIMESTAMP(), refresh_hash = NULL, actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id
     WHERE utilizador_id = v_id AND revogada_em IS NULL;
    UPDATE core_dispositivos_confiaveis SET revogado_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id
     WHERE utilizador_id = v_id AND revogado_em IS NULL;
    UPDATE core_recuperacoes_senha SET usado_em = UTC_TIMESTAMP() WHERE utilizador_id = v_id AND usado_em IS NULL;
    COMMIT;
    SELECT v_id AS id;

  -- Restaura um utilizador eliminado (suspenso, para o administrador rever antes de reactivar).
  WHEN p_accao = 'RESTAURAR' THEN
    IF v_id IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'UTILIZADOR_NAO_ENCONTRADO'; END IF;
    IF v_eliminado IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ESTADO_INALTERADO'; END IF;
    IF EXISTS (SELECT 1 FROM core_utilizadores WHERE email = v_email_actual AND id <> v_id) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'EMAIL_EM_USO';
    END IF;
    START TRANSACTION;
    UPDATE core_utilizadores SET deletado_em = NULL, estado = 'SUSPENSO', deletado_por = 0,
      actualizado_em = UTC_TIMESTAMP(), actualizado_por = p_utilizador_id
     WHERE id = v_id;
    -- Ligações a papéis entretanto eliminados não voltam.
    DELETE up FROM core_utilizador_papeis up JOIN core_papeis r ON r.id = up.papel_id
     WHERE up.utilizador_id = v_id AND r.deletado_em IS NOT NULL;
    COMMIT;
    SELECT v_id AS id;

  ELSE
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ACCAO_INVALIDA';
  END CASE;
END$$
DELIMITER ;


-- Dispositivos confiáveis. O identificador aleatório só é armazenado como hash.
SET NAMES utf8mb4;
DROP PROCEDURE IF EXISTS pro_gerenciar_dispositivo;
DELIMITER $$
CREATE PROCEDURE pro_gerenciar_dispositivo(
  IN p_accao VARCHAR(40), IN p_utilizador_id BIGINT UNSIGNED, IN p_id BIGINT UNSIGNED, IN p_dados JSON
)
SQL SECURITY DEFINER
BEGIN
  DECLARE v_device_hash CHAR(64) DEFAULT JSON_VALUE(p_dados, '$.deviceHash');
  DECLARE v_token_hash CHAR(64) DEFAULT JSON_VALUE(p_dados, '$.tokenHash');
  DECLARE v_nome VARCHAR(160) DEFAULT LEFT(JSON_VALUE(p_dados, '$.nome'), 160);
  DECLARE v_browser VARCHAR(120) DEFAULT LEFT(JSON_VALUE(p_dados, '$.navegador'), 120);
  DECLARE v_ip VARCHAR(45) DEFAULT LEFT(JSON_VALUE(p_dados, '$.ip'), 45);
  DECLARE v_user_agent VARCHAR(500) DEFAULT LEFT(JSON_VALUE(p_dados, '$.userAgent'), 500);
  DECLARE v_id BIGINT UNSIGNED;
  DECLARE v_user BIGINT UNSIGNED;
  DECLARE v_attempts INT DEFAULT 0;
  DECLARE v_name VARCHAR(160);
  DECLARE v_email VARCHAR(254);
  DECLARE v_language VARCHAR(5);
  DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;

  CASE
  WHEN p_accao = 'CONHECIDO' THEN
    SELECT id INTO v_id FROM core_dispositivos_confiaveis
     WHERE utilizador_id = p_utilizador_id AND identificador_hash = v_device_hash
       AND revogado_em IS NULL AND expira_em > UTC_TIMESTAMP() LIMIT 1;

    -- No primeiro acesso ao projecto, confia no dispositivo do administrador inicial apos validar a senha.
    IF v_id IS NULL
       AND (SELECT COUNT(*) FROM core_utilizadores WHERE deletado_em IS NULL) = 1
       AND EXISTS (
         SELECT 1 FROM core_utilizador_papeis up
         JOIN core_papeis p ON p.id = up.papel_id
         WHERE up.utilizador_id = p_utilizador_id AND p.codigo = 'administrator' AND p.deletado_em IS NULL
       )
       AND NOT EXISTS (SELECT 1 FROM core_sessoes WHERE utilizador_id = p_utilizador_id)
       AND NOT EXISTS (SELECT 1 FROM core_dispositivos_confiaveis WHERE utilizador_id = p_utilizador_id)
    THEN
      INSERT INTO core_dispositivos_confiaveis
        (utilizador_id, identificador_hash, nome, navegador, autorizado_em, ultimo_acesso_em, expira_em, criado_por)
      VALUES (p_utilizador_id, v_device_hash, COALESCE(NULLIF(v_browser, ''), 'Dispositivo inicial'), v_browser,
        UTC_TIMESTAMP(), UTC_TIMESTAMP(), DATE_ADD(UTC_TIMESTAMP(), INTERVAL 90 DAY), p_utilizador_id);
      SELECT id INTO v_id FROM core_dispositivos_confiaveis
       WHERE utilizador_id = p_utilizador_id AND identificador_hash = v_device_hash LIMIT 1;
    END IF;

    IF v_id IS NOT NULL THEN
      UPDATE core_dispositivos_confiaveis SET ultimo_acesso_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP()
       WHERE id = v_id;
      SELECT v_id AS id;
    END IF;

  WHEN p_accao = 'DESAFIAR' THEN
    IF IFNULL(v_device_hash, '') = '' OR IFNULL(v_token_hash, '') = '' THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'VALIDACAO_FALHOU';
    END IF;
    START TRANSACTION;
    SELECT id INTO v_user FROM core_utilizadores
     WHERE id = p_utilizador_id AND estado = 'ACTIVO' AND deletado_em IS NULL AND email_verificado_em IS NOT NULL
     FOR UPDATE;
    IF v_user IS NULL THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'CONTA_SUSPENSA'; END IF;
    SELECT COUNT(*) INTO v_attempts FROM core_verificacoes_email
     WHERE utilizador_id = p_utilizador_id AND finalidade = 'DISPOSITIVO' AND criado_em > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 HOUR);
    IF v_attempts >= 10 OR EXISTS (SELECT 1 FROM core_verificacoes_email WHERE utilizador_id = p_utilizador_id
         AND finalidade = 'DISPOSITIVO' AND usado_em IS NULL AND criado_em > DATE_SUB(UTC_TIMESTAMP(), INTERVAL 60 SECOND)) THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'LIMITE_DISPOSITIVO';
    END IF;
    INSERT INTO core_verificacoes_email (utilizador_id, token_hash, finalidade, dispositivo_hash, navegador,
      ip_origem, expira_em, criado_por)
    VALUES (p_utilizador_id, v_token_hash, 'DISPOSITIVO', v_device_hash, v_browser, v_ip,
      DATE_ADD(UTC_TIMESTAMP(), INTERVAL 15 MINUTE), p_utilizador_id);
    COMMIT;
    SELECT id, nome, email, idioma INTO v_user, v_name, v_email, v_language
      FROM core_utilizadores WHERE id = p_utilizador_id AND estado = 'ACTIVO' AND email_verificado_em IS NOT NULL;
    SELECT v_user AS utilizador_id, v_name AS nome, v_email AS email, v_language AS idioma;

  WHEN p_accao = 'VALIDAR_LINK' THEN
    SELECT COUNT(*) INTO v_attempts
      FROM core_verificacoes_email ve
      JOIN core_utilizadores u ON u.id = ve.utilizador_id
     WHERE ve.token_hash = v_token_hash AND ve.dispositivo_hash = v_device_hash
       AND ve.finalidade = 'DISPOSITIVO' AND ve.usado_em IS NULL AND ve.expira_em > UTC_TIMESTAMP()
       AND u.estado = 'ACTIVO' AND u.deletado_em IS NULL AND u.email_verificado_em IS NOT NULL;
    SELECT (v_attempts = 1) AS valido;

  WHEN p_accao = 'CANCELAR_DESAFIO' THEN
    UPDATE core_verificacoes_email SET usado_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP(),
      actualizado_por = p_utilizador_id
     WHERE utilizador_id = p_utilizador_id AND token_hash = v_token_hash
       AND finalidade = 'DISPOSITIVO' AND usado_em IS NULL;
    SELECT ROW_COUNT() AS cancelados;

  WHEN p_accao = 'LISTAR' THEN
    SELECT id, nome, navegador, autorizado_em, ultimo_acesso_em, expira_em, revogado_em,
      (identificador_hash = v_device_hash) AS actual
      FROM core_dispositivos_confiaveis WHERE utilizador_id = p_utilizador_id
     ORDER BY revogado_em IS NULL DESC, ultimo_acesso_em DESC, id DESC;

  WHEN p_accao = 'REVOGAR' THEN
    START TRANSACTION;
    UPDATE core_dispositivos_confiaveis SET revogado_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP(),
      actualizado_por = p_utilizador_id
     WHERE id = p_id AND utilizador_id = p_utilizador_id AND revogado_em IS NULL;
    UPDATE core_sessoes SET revogada_em = UTC_TIMESTAMP(), refresh_hash = NULL, actualizado_em = UTC_TIMESTAMP(),
      actualizado_por = p_utilizador_id
     WHERE dispositivo_id = p_id AND utilizador_id = p_utilizador_id AND revogada_em IS NULL;
    SET v_id = ROW_COUNT();
    COMMIT;
    SELECT v_id AS revogadas;

  WHEN p_accao = 'REVOGAR_TODOS' THEN
    START TRANSACTION;
    UPDATE core_dispositivos_confiaveis SET revogado_em = UTC_TIMESTAMP(), actualizado_em = UTC_TIMESTAMP(),
      actualizado_por = p_utilizador_id
     WHERE utilizador_id = p_utilizador_id AND revogado_em IS NULL;
    UPDATE core_sessoes SET revogada_em = UTC_TIMESTAMP(), refresh_hash = NULL, actualizado_em = UTC_TIMESTAMP(),
      actualizado_por = p_utilizador_id
     WHERE utilizador_id = p_utilizador_id AND dispositivo_id IS NOT NULL AND revogada_em IS NULL;
    SET v_id = ROW_COUNT();
    COMMIT;
    SELECT v_id AS revogadas;

  ELSE
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ACCAO_INVALIDA';
  END CASE;
END$$
DELIMITER ;



-- ---------------------------------------------------------------------
-- MODULO 3: INSERTS DE DADOS
-- ---------------------------------------------------------------------

-- Dados de referência.
INSERT IGNORE INTO core_permissoes (codigo, nome) VALUES
  ('users.read', 'Ver utilizadores'),
  ('users.write', 'Gerir utilizadores'),
  ('roles.read', 'Ver perfis'),
  ('roles.write', 'Gerir perfis'),
  ('account.password', 'Alterar a própria senha'),
  ('account.sessions', 'Gerir as próprias sessões'),
  ('account.devices', 'Gerir dispositivos confiáveis');

-- Permissão da auditoria descontinuada: retira-a dos perfis e do catálogo.

INSERT INTO core_papeis (codigo, nome, descricao)
SELECT 'administrator', 'Administrador', 'Acesso de administração do Project Master' FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM core_papeis WHERE codigo = 'administrator');

INSERT IGNORE INTO core_papel_permissoes (papel_id, permissao_id)
SELECT r.id, p.id FROM core_papeis r CROSS JOIN core_permissoes p WHERE r.codigo = 'administrator' AND r.deletado_em IS NULL;

-- Primeiro utilizador e administrador (email: nurdineabacarsaide@gmail.com, senha: Senha@123).
INSERT INTO core_utilizadores (nome, email, senha_hash, email_verificado_em)
SELECT 'Nurdine Abacar Saide', 'nurdineabacarsaide@gmail.com',
       '$2b$12$thyhLrJ7BjVwqaYAEyW79O6TG.J7opcjqzJSn1kIO3cHYiCFozZfm', UTC_TIMESTAMP()
WHERE NOT EXISTS (
  SELECT 1 FROM core_utilizadores WHERE email = 'nurdineabacarsaide@gmail.com'
);

INSERT IGNORE INTO core_utilizador_papeis (utilizador_id, papel_id)
SELECT u.id, r.id
  FROM core_utilizadores u
  JOIN core_papeis r ON r.codigo = 'administrator'
 WHERE u.email = 'nurdineabacarsaide@gmail.com';

-- A API executa apenas stored procedures; o utilizador nao consulta tabelas directamente.
GRANT EXECUTE ON project_master.* TO 'core_app'@'%';


-- ---------------------------------------------------------------------
-- DADOS DE ACESSO ADMIN
-- ---------------------------------------------------------------------
-- utilizador: nurdineabacarsaide@gmail.com
-- senha: Senha@123

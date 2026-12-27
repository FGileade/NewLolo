/**
 * ADVENTURES OF LOLO - ALBW DIORAMA & GBA EDITION
 * Single persistent ConsoleShell from TITLE through PLAYING, PAUSED, GAME_OVER, and ALL_CLEAR
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useGameEngine } from './game/useGameEngine';
import { HeroSkin, spriteAtlas } from './game/spriteAtlas';
import { LEVELS } from './game/levels';
import { GameCanvas } from './components/GameCanvas';
import { DioramaCanvas } from './components/DioramaCanvas';
import type { GraphicsMode } from './components/NESHud';
import { ConsoleShell, DEFAULT_PANEL, type ConsolePanel, type PauseTab } from './components/ConsoleShell';
import type { SpecialPowerType } from './game/types';
import { sound } from './game/sound';
import { LevelSelectModal } from './components/LevelSelectModal';
import { StoryModal } from './components/StoryModal';
import { GameOverModal } from './components/GameOverModal';
import { EndingScreen } from './components/EndingScreen';
import { PixelSpriteIcon } from './components/PixelSpriteIcon';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, iniciarLogin, ssoPronto } from './sso';
import { activeSlot, listSlots, loadSlot, saveToSlot } from './cloudSave';
import {
  abrirCarregar, abrirInstalador, abrirSalvar, abrirSuporte, iniciarTela, iniciarVoltar, irParaPlataforma,
  jogoInstalado, observarInstalacao,
} from './gileade';
import { acabouDeAtualizar, procurarAtualizacoes, versaoDoBuild } from './updates';

const SKIN_STORAGE_KEY = 'NEW_LOLO_HERO_SKIN_V1';
const GFX_STORAGE_KEY = 'NEW_LOLO_GRAPHICS_MODE_V1';
const RESTART_CONFIRM_TEXT = 'Toque de novo para reiniciar';

const HERO_OPTIONS: { id: HeroSkin; label: string; spriteKey: 'HERO_BLUE' | 'HERO_NINJA' }[] = [
  { id: 'BLUE_HERO', label: 'A Guardiã', spriteKey: 'HERO_BLUE' },
  { id: 'GREEN_NINJA', label: 'O Guardião', spriteKey: 'HERO_NINJA' }
];

const POWER_LABEL: Record<SpecialPowerType, string> = {
  HAMMER: 'Martelo',
  BRIDGE: 'Ponte',
  ARROW_ROTATE: 'Girar seta',
};

export default function App() {
  const [activePanel, setActivePanel] = useState<ConsolePanel | null>(null);
  const [restartArmed, setRestartArmed] = useState(false);
  const [titleMenuOpen, setTitleMenuOpen] = useState(false);
  // Entrada padrão Gileade: Login ou Jogar como convidado (escolha de convidado vale nesta aba).
  const [entry, setEntry] = useState<'carregando' | 'escolher' | 'convidado' | 'conta'>('carregando');
  const [accountName, setAccountName] = useState<string | undefined>();
  useEffect(() => {
    let stop: (() => void) | undefined;
    let alive = true;
    void Promise.all([auth.authStateReady(), ssoPronto]).then(() => {
      if (!alive) return;
      stop = onAuthStateChanged(auth, (user) => {
        setAccountName(user ? user.displayName ?? user.email ?? undefined : undefined);
        setEntry(user ? 'conta' : sessionStorage.getItem('gge_entrada') === 'convidado' ? 'convidado' : 'escolher');
      });
    });
    return () => {
      alive = false;
      stop?.();
    };
  }, []);
  const handleLogin = useCallback(() => {
    void iniciarLogin();
  }, []);
  const handleGuest = useCallback(() => {
    sessionStorage.setItem('gge_entrada', 'convidado');
    setEntry('convidado');
  }, []);
  const handleSignOut = useCallback(() => {
    sessionStorage.setItem('gge_entrada', 'convidado');
    void signOut(auth);
  }, []);
  // Instalar: some quando o jogo já está instalado neste aparelho.
  const [installed, setInstalled] = useState(jogoInstalado);
  useEffect(() => observarInstalacao(() => setInstalled(jogoInstalado())), []);
  const handleInstall = useCallback(() => {
    abrirInstalador({ nome: 'Guardiões do Castelo', icone: '/icons/icon-192x192.png' });
  }, []);
  const [muted, setMuted] = useState(sound.getIsMuted());
  const [volume, setVolume] = useState(sound.getVolume());
  const wasPlayingRef = useRef(false);

  // Configurações › Procurar atualizações
  const [updateStatus, setUpdateStatus] = useState<string>(() => acabouDeAtualizar() ? '✅ Aplicação atualizada com sucesso.' : 'Mantenha o jogo na versão mais recente');
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const handleCheckUpdates = useCallback(async () => {
    if (checkingUpdate) return;
    setCheckingUpdate(true);
    setUpdateStatus('🔍 Procurando atualizações...');
    const resultado = await procurarAtualizacoes();
    if (resultado === 'recarregando') {
      setUpdateStatus('🔄 Reiniciando com a versão nova...');
      return;
    }
    setUpdateStatus(resultado === 'atualizado' ? '✔ Você já está na versão mais recente.' : 'Sem conexão. Tente de novo.');
    setCheckingUpdate(false);
  }, [checkingUpdate]);

  const handleToggleMute = useCallback(() => {
    setMuted(sound.toggleMute());
  }, []);

  const pauseFromKeyboard = useCallback(() => {
    wasPlayingRef.current = true;
    setActivePanel(DEFAULT_PANEL);
    setScreenRef.current('PAUSED');
  }, []);

  const {
    screen,
    setScreen,
    liveRef,
    currentLevel,
    currentLevelIndex,
    unlockedLevel,
    crtEnabled,
    setCrtEnabled,
    player,
    hearts,
    chest,
    movePlayer,
    pushObject,
    pullObject,
    shootMagic,
    useSpecialPower,
    resetRoom,
    startGame,
    continueGame
  } = useGameEngine({
    keyboardBlocked: activePanel !== null,
    onPauseShortcut: pauseFromKeyboard,
    onMuteShortcut: handleToggleMute
  });

  const setScreenRef = useRef(setScreen);
  setScreenRef.current = setScreen;

  const [heroSkin, setHeroSkin] = useState<HeroSkin>(() => {
    try {
      const saved = localStorage.getItem(SKIN_STORAGE_KEY);
      if (saved === 'BLUE_HERO' || saved === 'GREEN_NINJA') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'GREEN_NINJA';
  });

  const [graphicsMode, setGraphicsMode] = useState<GraphicsMode>(() => {
    try {
      const saved = localStorage.getItem(GFX_STORAGE_KEY) as GraphicsMode | null;
      if (saved === '3D_ALBW' || saved === '2D_GBA') {
        return saved;
      }
    } catch {
      // ignore
    }
    return '2D_GBA';
  });

  useEffect(() => {
    spriteAtlas.load();
  }, []);

  // Clear start/level panels when transitioning to terminal screens
  useEffect(() => {
    if (screen === 'GAME_OVER' || screen === 'ALL_CLEAR') {
      wasPlayingRef.current = false;
      setActivePanel(null);
    }
  }, [screen]);

  // A confirmação de "Reiniciar sala" na PAUSA vale só enquanto a aba Partida está aberta.
  useEffect(() => {
    setRestartArmed(false);
  }, [activePanel?.tab, activePanel?.jornada]);

  const collectedFloorParts = hearts.filter(heart => heart.collected).length;
  const totalHeartParts = hearts.length + 1; // 3 enigmas + 4ª parte no baú = 4 partes
  const collectedHeartParts = collectedFloorParts + (chest.isCollected ? 1 : 0);
  const remainingHearts = hearts.length - collectedFloorParts;
  const safeUnlockedIndex = Math.max(0, Math.min(unlockedLevel, LEVELS.length - 1));
  const continueRoom = LEVELS[safeUnlockedIndex] || LEVELS[0];
  const hasProgress = unlockedLevel > 0;
  const inMatch = screen === 'PLAYING' || screen === 'PAUSED';

  // Floating feedback banner when 3rd part opens the chest or 4th part completes the heart
  const [heartBanner, setHeartBanner] = useState<{ text: string; sub: string; id: number } | null>(null);
  const prevChestOpenRef = useRef(chest.isOpen);
  const prevChestCollectedRef = useRef(chest.isCollected);
  const prevLevelIdRef = useRef(currentLevel.id);

  useEffect(() => {
    if (currentLevel.id !== prevLevelIdRef.current) {
      prevLevelIdRef.current = currentLevel.id;
      prevChestOpenRef.current = chest.isOpen;
      prevChestCollectedRef.current = chest.isCollected;
      setHeartBanner(null);
      return;
    }

    let timer: number | undefined;
    if (chest.isCollected && !prevChestCollectedRef.current) {
      setHeartBanner({
        text: 'CORAÇÃO COMPLETO! (4/4)',
        sub: 'Inimigos sumiram · Escada aberta!',
        id: Date.now()
      });
      timer = window.setTimeout(() => setHeartBanner(null), 2600);
    } else if (chest.isOpen && !prevChestOpenRef.current) {
      setHeartBanner({
        text: 'BAÚ ABERTO! (3/4)',
        sub: 'Colete a 4ª parte dentro do baú!',
        id: Date.now()
      });
      timer = window.setTimeout(() => setHeartBanner(null), 2400);
    }
    prevChestOpenRef.current = chest.isOpen;
    prevChestCollectedRef.current = chest.isCollected;
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [currentLevel.id, chest.isOpen, chest.isCollected]);

  const closeAllPanels = useCallback((resumeIfPaused = true) => {
    setActivePanel(null);
    if (resumeIfPaused && (wasPlayingRef.current || screen === 'PAUSED')) {
      wasPlayingRef.current = false;
      setScreen('PLAYING');
    } else if (!resumeIfPaused) {
      wasPlayingRef.current = false;
    }
  }, [screen, setScreen]);

  const openPause = useCallback((tab: PauseTab) => {
    if (screen === 'PLAYING') {
      wasPlayingRef.current = true;
      setScreen('PAUSED');
    } else if (screen === 'PAUSED') {
      wasPlayingRef.current = true;
    }
    setActivePanel(prev => ({ ...(prev ?? DEFAULT_PANEL), tab }));
  }, [screen, setScreen]);

  const handleBackPanel = useCallback(() => {
    if (!activePanel) {
      setTitleMenuOpen(false);
      return;
    }
    closeAllPanels(true);
  }, [activePanel, closeAllPanels]);

  // Botão central: Configurações. Start / ☰: Jornada › Partida.
  const handleToggleMenu = useCallback(() => {
    if (activePanel?.tab === 'config') {
      closeAllPanels(true);
    } else {
      openPause('config');
    }
  }, [activePanel, closeAllPanels, openPause]);

  const handleToggleStart = useCallback(() => {
    if (screen === 'TITLE' && !titleMenuOpen && !activePanel) {
      setTitleMenuOpen(true);
    } else if (activePanel) {
      closeAllPanels(true);
    } else {
      setActivePanel(DEFAULT_PANEL);
      openPause('jornada');
    }
  }, [activePanel, screen, titleMenuOpen, closeAllPanels, openPause]);

  const handleSelectHeroSkin = (skin: HeroSkin) => {
    sound.playSelect();
    setHeroSkin(skin);
    try {
      localStorage.setItem(SKIN_STORAGE_KEY, skin);
    } catch {
      // ignore
    }
  };

  const handleToggleGraphicsMode = () => {
    setGraphicsMode(prev => {
      const next: GraphicsMode = prev === '3D_ALBW' ? '2D_GBA' : '3D_ALBW';
      try {
        localStorage.setItem(GFX_STORAGE_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleStartNewGame = () => {
    closeAllPanels(false);
    startGame(0);
  };

  const handleContinueGame = () => {
    closeAllPanels(false);
    continueGame();
  };

  const handleSelectLevel = (levelIndex: number) => {
    closeAllPanels(false);
    startGame(levelIndex);
  };

  const handleRestartRoom = () => {
    if (liveRef.current.player.isDead || liveRef.current.player.isVictory) {
      closeAllPanels(true);
      return;
    }
    closeAllPanels(false);
    resetRoom();
  };

  const handleGoHome = () => {
    closeAllPanels(false);
    sound.stopBgm();
    setTitleMenuOpen(false);
    setScreen('TITLE');
  };

  // Padrão Gileade Games: tela cheia, controle e botão voltar olham sempre para o estado atual.
  const shellRef = useRef({ pause: () => {}, paused: () => false as boolean, back: () => false as boolean });
  shellRef.current = {
    pause: () => {
      if (screen !== 'PLAYING') return;
      setActivePanel(DEFAULT_PANEL);
      openPause('jornada');
    },
    paused: () => screen === 'PAUSED' || activePanel !== null,
    back: () => {
      if (activePanel) closeAllPanels(true);
      else if (screen === 'PLAYING') shellRef.current.pause();
      else if (screen === 'PAUSED') closeAllPanels(true);
      else if (screen !== 'TITLE') handleGoHome();
      else if (titleMenuOpen) setTitleMenuOpen(false);
      else return false;
      return true;
    },
  };
  useEffect(() => {
    iniciarTela({ pausar: () => shellRef.current.pause(), pausado: () => shellRef.current.paused() });
    return iniciarVoltar(() => shellRef.current.back());
  }, []);

  const handleSave = () => abrirSalvar({
    conta: entry === 'conta',
    listar: listSlots,
    slotEmUso: activeSlot,
    gravar: saveToSlot,
    nota: 'O save guarda o andar; a sala em andamento recomeça.',
    aoContinuar: () => closeAllPanels(true),
    aoSair: handleGoHome,
    aoEntrar: handleLogin,
  });
  const handleLoad = () => abrirCarregar({ listar: listSlots, carregar: loadSlot, aoCarregar: handleContinueGame });

  const statusBar = inMatch ? (
    <>
      <span>Andar {currentLevelIndex + 1}/{LEVELS.length}</span>
      <span>{chest.isCollected ? '♥ 4/4 Escada!' : chest.isOpen ? '♥ 3/4 Baú!' : `♥ ${collectedHeartParts}/${totalHeartParts}`}</span>
      <span>{player.shots} magia</span>
      <span>{player.lives} vidas</span>
      <span>{player.score} pts</span>
    </>
  ) : screen === 'GAME_OVER' ? (
    <>
      <span>GAME OVER</span>
      <span>{player.score} pts</span>
    </>
  ) : screen === 'ALL_CLEAR' ? (
    <>
      <span>TOPO · {LEVELS.length}/{LEVELS.length}</span>
      <span>{player.score} pts</span>
    </>
  ) : null;

  const heroLabel = HERO_OPTIONS.find(option => option.id === heroSkin)?.label ?? 'O Guardião';
  const emeraldCount = currentLevel.emeralds.length;
  const powerLabel = player.powerType ? POWER_LABEL[player.powerType] : null;
  const powerState = !player.powerType
    ? 'Sem poder nesta sala'
    : player.powerUsed
    ? 'Já usado'
    : player.powerAvailable
    ? 'Pronto: aperte B'
    : `Libera com ${player.powerHeartsNeeded} corações`;
  const item = (label: string, onClick: () => void, sub?: string, variant?: 'primary' | 'save' | 'quit', pressed?: boolean) => (
    <button type="button" className={`pause-item${variant ? ` pause-item--${variant}` : ''}`} aria-pressed={pressed} onClick={onClick}>
      {label}{sub && <small>{sub}</small>}
    </button>
  );

  const pauseHero = (
    <>
      <div className="pause-portrait">
        <PixelSpriteIcon spriteKey={spriteAtlas.getHeroSpriteKey(heroSkin)} alt="" className="pause-portrait-img" />
      </div>
      <div className="pause-info">
        <strong>{heroLabel}</strong>
        <dl>
          <dt>Vidas</dt>
          <dd className="pause-hp">{'♥'.repeat(Math.min(player.lives, 5))}{player.lives > 5 ? ` ${player.lives}` : ''}</dd>
          <dt>Esmeraldas</dt>
          <dd className="pause-gold">{inMatch ? emeraldCount : '–'}</dd>
          <dt>Pontos</dt>
          <dd className="pause-gold">{player.score}</dd>
        </dl>
        {inMatch && powerLabel && (
          <ul className="pause-tags" aria-label="Poderes">
            <li>{powerLabel}{player.powerUsed ? ' (usado)' : player.powerAvailable ? ' (pronto)' : ''}</li>
          </ul>
        )}
      </div>
    </>
  );

  const partidaContent = inMatch ? (
    <>
      <div className="pause-game">
        <div>
          <strong>Guardiões do Castelo</strong>
          <span>M{currentLevel.world}-{currentLevel.roomNumber} · {currentLevel.name}</span>
        </div>
        <span className="pause-game-hp" aria-label={`${collectedHeartParts} de ${totalHeartParts} partes do coração`}>{collectedHeartParts}/{totalHeartParts} ♥</span>
      </div>
      {item('Continuar partida', () => closeAllPanels(true), undefined, 'primary')}
      {item(restartArmed ? RESTART_CONFIRM_TEXT : 'Reiniciar sala', () => {
        if (restartArmed) handleRestartRoom();
        else setRestartArmed(true);
      }, restartArmed ? 'A sala volta ao começo' : 'Pede confirmação')}
      {entry === 'conta'
        ? item('Salvar', handleSave, 'Escolha o slot e continue, saia ou volte à plataforma', 'save')
        : <>
            {item('Login para salvar', handleSave, 'Convidado joga sem salvar', 'save')}
            {item('Retornar à Gileade Games', irParaPlataforma, 'Abre a plataforma')}
          </>}
      {item('Sair para o título', handleGoHome, entry === 'conta' ? 'As salas liberadas ficam na conta' : 'Convidado: as salas liberadas valem só nesta visita', 'quit')}
    </>
  ) : screen === 'GAME_OVER' ? (
    <>
      {item('Continuar', handleContinueGame, '5 vidas', 'primary')}
      {item('Sair para o título', handleGoHome, undefined, 'quit')}
    </>
  ) : screen === 'ALL_CLEAR' ? (
    <>
      {item('Novo jogo', handleStartNewGame, undefined, 'primary')}
      {item('Sair para o título', handleGoHome, undefined, 'quit')}
    </>
  ) : (
    <>
      {item('Novo jogo', handleStartNewGame, undefined, 'primary')}
      {hasProgress && item('Continuar', handleContinueGame, `M${continueRoom.world}-${continueRoom.roomNumber}`)}
    </>
  );

  const panelContent = (panel: ConsolePanel) => {
    if (panel.tab === 'mochila') {
      if (!inMatch) return <p className="pause-note">Comece uma partida para ver a mochila.</p>;
      return (
        <>
          <h3 className="pause-section pause-section--plain">Mochila</h3>
          <div className="bag-list">
            <div className="bag-slot"><strong>{collectedHeartParts}/{totalHeartParts}</strong>Partes do coração</div>
            <div className="bag-slot"><strong>{chest.isCollected ? 'Aberta' : chest.isOpen ? 'No baú!' : `${remainingHearts} faltam`}</strong>Escada / Baú</div>
            <div className="bag-slot"><strong>{player.shots}</strong>Tiros mágicos</div>
          </div>
          <h3 className="pause-section">Poder da sala</h3>
          <dl className="pause-dl">
            <dt>{powerLabel ?? 'Nenhum'}</dt>
            <dd>{powerState}</dd>
          </dl>
          <p className="pause-note" style={{ fontStyle: 'italic' }}>
            “De tudo o que se deve guardar, guarde bem o seu coração, porque dele procedem as fontes da vida.” — Provérbios 4:23 (NAA)
          </p>
        </>
      );
    }
    if (panel.tab === 'config') {
      if (panel.config === 'Áudio') return <>
        {item('Som', handleToggleMute, muted ? 'Desligado' : 'Ligado', undefined, !muted)}
        {item('Volume', () => setVolume(sound.cycleVolume()), volume)}
      </>;
      if (panel.config === 'Personagem') {
        return HERO_OPTIONS.map(option => (
          <button type="button" key={option.id} aria-pressed={heroSkin === option.id}
            onClick={() => handleSelectHeroSkin(option.id)} className="pause-item pause-theme">
            <PixelSpriteIcon spriteKey={option.spriteKey} alt="" className="w-8 h-8" />
            {option.label}
          </button>
        ));
      }
      if (panel.config === 'Console') return null;
      return <>
        {item('Visual', handleToggleGraphicsMode, graphicsMode === '3D_ALBW' ? '3D Diorama' : '2D GBA')}
        {graphicsMode === '2D_GBA' && item('Efeito CRT', () => setCrtEnabled(value => !value), crtEnabled ? 'Ligado' : 'Desligado', undefined, crtEnabled)}
        <h3 className="pause-section">Atualizações</h3>
        {item('🔄 Procurar atualizações', () => { void handleCheckUpdates(); }, updateStatus)}
        <p className="pause-note" style={{ whiteSpace: 'pre-line' }}>{versaoDoBuild()}</p>
        <h3 className="pause-section">Aplicativo</h3>
        {!installed && item('Instalar o jogo', handleInstall, 'Fica no aparelho, com ícone próprio')}
        {item('Ajuda e suporte', () => abrirSuporte('o Guardiões do Castelo'), 'WhatsApp e e-mail da Gileade Hub')}
      </>;
    }
    if (panel.jornada === 'Fases') {
      return <LevelSelectModal unlockedLevel={unlockedLevel} onSelectLevel={handleSelectLevel} />;
    }
    if (panel.jornada === 'Guia') return <StoryModal />;
    return partidaContent;
  };

  return (
    <main className="lolo-console-page select-none">
      <ConsoleShell
        screen={screen}
        titleMenuOpen={titleMenuOpen}
        activePanel={activePanel}
        panelContent={panelContent}
        pauseHero={pauseHero}
        onPanelChange={setActivePanel}
        hint={currentLevel.hint}
        status={statusBar}
        onMove={movePlayer}
        onA={pushObject}
        onB={pullObject}
        onL={shootMagic}
        onR={useSpecialPower}
        onToggleMenu={handleToggleMenu}
        onToggleStart={handleToggleStart}
        onBackPanel={handleBackPanel}
        onToggleMuteShortcut={handleToggleMute}
      >
        {inMatch && (
          <div className="gba-lolo-stage">
            {graphicsMode === '3D_ALBW' ? (
              <DioramaCanvas liveRef={liveRef} heroSkin={heroSkin} />
            ) : (
              <GameCanvas
                liveRef={liveRef}
                crtEnabled={crtEnabled}
                heroSkin={heroSkin}
              />
            )}

            {heartBanner && !player.isDead && !player.isVictory && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 rounded-lg bg-[#141b1b]/90 border-2 border-[#ffe18d] shadow-lg font-pixel text-center pointer-events-none whitespace-nowrap">
                <div className="text-[10px] font-bold text-[#ffe18d]">{heartBanner.text}</div>
                <div className="text-[8px] text-[#fce2ca] mt-0.5">{heartBanner.sub}</div>
              </div>
            )}

            {player.isDead && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 font-pixel pointer-events-none">
                <span className="text-[#e0394c] text-base font-bold">DERROTADO!</span>
                <span className="text-[10px] text-[#fce2ca] mt-1 max-w-[240px] text-center px-3">
                  {player.deathReason || 'Tente novamente!'}
                </span>
              </div>
            )}

            {player.isVictory && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#141b1b]/75 font-pixel pointer-events-none text-center px-3">
                <span className="text-[#ffe18d] text-base font-bold">CORAÇÃO COMPLETO!</span>
                <span className="text-[10px] text-[#fce2ca] mt-0.5">Subindo para o próximo andar…</span>
                <span className="text-xs text-[#adbc3a] mt-1 font-bold">+500 PONTOS</span>
              </div>
            )}
          </div>
        )}

        {screen === 'TITLE' && (
          <section id="campaign" data-screen={titleMenuOpen ? 'title' : 'press'} aria-label="Menu inicial">
            <div className="illustration" aria-hidden="true">
              <div className="art lolo-title-art">
                <PixelSpriteIcon spriteKey={spriteAtlas.getHeroSpriteKey(heroSkin)} alt="" className="lolo-title-hero" />
              </div>
            </div>
            <img className="gileade-title-logo" src="/brand/logo-oficial-azul-transparente-v1.png" alt="Gileade Games" width={455} height={497} />
            <h1 className="lolo-title-name">
              <img src="/assets/castle-night/wordmark.png" alt="Guardiões do Castelo" />
            </h1>
            <div className="content">
              <div className="main-menu">
                {titleMenuOpen && entry === 'escolher' ? (
                  <>
                    <button className="option" type="button" data-sem-tela-cheia onClick={handleLogin}>Login</button>
                    <button className="option" type="button" onClick={handleGuest}>Jogar como convidado</button>
                  </>
                ) : titleMenuOpen ? (
                  <>
                    {hasProgress && <button className="option" type="button" onClick={handleContinueGame}>Continuar</button>}
                    <button className="option" type="button" onClick={handleStartNewGame}>Novo jogo</button>
                    {entry === 'conta' && hasProgress && (
                      <button className="option" type="button" onClick={handleLoad}>Carregar partida</button>
                    )}
                    {entry === 'conta' && (
                      <button className="option" type="button" onClick={handleSignOut}>Sair da conta</button>
                    )}
                  </>
                ) : (
                  <button className="option" type="button" onClick={() => setTitleMenuOpen(true)}>Pressione A ou toque</button>
                )}
              </div>
              {titleMenuOpen && (
                <div className="hints">
                  <span className="hint-info"><kbd>A</kbd> Selecionar</span>
                  <span className="hint-info" style={{ fontStyle: 'italic' }}>
                    “Guarde bem o seu coração, porque dele procedem as fontes da vida.” — Pv 4:23 (NAA)
                  </span>
                  {entry === 'escolher' && <span className="hint-info">Login salva o progresso na sua conta Gileade Games. Convidado joga sem salvar.</span>}
                  {entry === 'conta' && <span className="hint-info">Conta: {accountName ?? 'Gileade Games'} · progresso salvo na conta</span>}
                  {entry === 'convidado' && <span className="hint-info">Convidado: o progresso não é salvo. Entre com a conta para salvar</span>}
                  {!installed && <button className="hint" type="button" data-console-shortcut onClick={handleInstall}>Instalar o jogo</button>}
                  <button className="hint" type="button" data-console-shortcut onClick={handleBackPanel}><kbd>B</kbd> Voltar</button>
                </div>
              )}
            </div>
          </section>
        )}

        {screen === 'GAME_OVER' && (
          <div className="gba-lolo-screen">
            <GameOverModal
              score={player.score}
              onContinue={handleContinueGame}
              onGoHome={handleGoHome}
            />
          </div>
        )}

        {screen === 'ALL_CLEAR' && (
          <div className="gba-lolo-screen">
            <EndingScreen
              score={player.score}
              heroSkin={heroSkin}
              onGoHome={handleGoHome}
            />
          </div>
        )}
      </ConsoleShell>
    </main>
  );
}

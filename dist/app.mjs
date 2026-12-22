import {installGuideErrands} from './guide-errands-ui.mjs';
import {showGrownupAtlas,resetGrownupAtlas} from './grownup-atlas-ui.mjs';
import {sharedSideActive,prepareSharedDisplay} from './shared-side-ui.mjs';
import {mixerActive,prepareMixerDisplay} from './rule-mixer-ui.mjs';
import {curveActive,prepareCurveDisplay} from './curve-window-ui.mjs';
import {rehearsalActive,rehearsalEntry,bindRehearsalEntry,rehearsalPage,bindRehearsal} from './rehearsal-ui.mjs';
import {pauseMillFilm,stopMillFilm} from './mill-film.mjs';
import {touchRooms,newRoomsPage,markNewRooms,setActiveRooms,readRooms,roomsKey,roomsPrefix,mergeRooms,roomShelf} from './new-for-you.mjs';
import {beatBenchPage,beatBenchEntry,beatBenchNotes,bindBeatBench,resetBeatBenchView} from './beat-bench-ui.mjs';
import {longWordPage,longWordEntry,longWordNotes,bindLongWord,resetLongWordView} from './long-word-workshop-ui.mjs';
import {wordListShelfPage,wordListShelfEntry,wordListShelfNotes,bindWordListShelf,resetWordListShelfView} from './word-list-shelf-ui.mjs';
import {pipsCopyPage,pipsCopyEntry,pipsCopyNotes,bindPipsCopy,resetPipsCopyView} from './pips-copy-ui.mjs';
import {endingsShelfPage,endingsShelfEntry,endingsShelfNotes,bindEndingsShelf,resetEndingsShelfView} from './endings-shelf-ui.mjs';
import {stainedMapPage,stainedMapEntry,stainedMapNotes,bindStainedMap,resetStainedMapView} from './stained-map-ui.mjs';
import {marketSignsPage,bindMarketSigns,marketSignsNotes,resetMarketSignsView} from './market-signs-ui.mjs';
import {writingPage,bindWriting,writingNotes,writingEntry} from './writing-table-ui.mjs';
import {puzzleArt} from './puzzle-art.mjs';
import {seedExchangePage,bindSeedExchange,seedExchangeNotes,seedExchangeEntry,guardSeedExchangeNavigation} from './seed-exchange-ui.mjs';
import {wordRoomPage,bindWordRoom,wordRoomNotes,resetWordRoomView} from './word-room-ui.mjs';
import {letterpressPage,bindLetterpress,resetLetterpressView,letterpressEntry} from './letterpress-ui.mjs';
import {parcelLabelsPage,bindParcelLabels,parcelLabelsNotes,guardParcelLabelsNavigation} from './parcel-labels-ui.mjs';
import {learningJourneysPage,bindLearningJourneys,prepareJourneyDisplay} from './learning-journeys.mjs';
import {bindHomeEntry,ownHomeAction} from './home-entry.mjs';
import {millEnergyPage,bindMillEnergy,resetMillEnergy,stopMillEnergyMotion} from './mill-energy.mjs';
import {questionBenchPage,bindQuestionBench,resetQuestionBench} from './question-bench-ui.mjs';
import {lensBenchPage,bindLensBench,resetLensBench,lensBenchEntry} from './lens-bench-ui.mjs';
import {livingLayersPage,bindLivingLayers,resetLivingLayers,livingLayersEntry} from './living-layers-ui.mjs';
import {cellStudioPage,bindCellStudio,resetCellStudio} from './cell-studio-ui.mjs';
import {pauseLiftFilm,stopLiftFilm} from './lift-film.mjs';
import {liftYardPage,bindLiftYard,resetLiftYard,stopLiftMotion} from './lift-yard.mjs';
import {pauseWaterFilm,stopWaterFilm} from './water-phase-film.mjs';
import {pauseWaterRingFilm,stopWaterRingFilm} from './water-ring-film.mjs';
import {soundWindowPage,bindSoundWindow,resetSoundWindow,pauseSoundFilm,stopSoundFilm,stopSoundTone} from './sound-window.mjs';
import {switchTablePage,bindSwitchTable,resetSwitchTable,pauseSwitchFilm,stopSwitchFilm} from './switch-table.mjs';
import {resetWaterPhase} from './water-phase.mjs';
import {diffusionTrayPage,bindDiffusionTray,resetDiffusionTray} from './diffusion-tray-ui.mjs';
import {pauseRhythmSong,stopRhythmSong} from './rhythm-song.mjs';
import {stopTownFilm} from './town-film.mjs';
import {ferryPage,bindFerry,resetFerryVisit,ferryEntry} from './ferry-ui.mjs';
import {hingePage,bindHinge,resetHingeVisit} from './hinge-ui.mjs';
import {mapReadingPage,bindMapReading,resetMapReading,guardMapReadingNavigation} from './map-reading-ui.mjs';
import {timingPage,timingEntry,timingRefusal,bindTiming,guardTimingNavigation} from './timing-desk-ui.mjs';
import {prepareTimingDisplay} from './timing-desk-core.mjs';
import {ledgerPage,ledgerEntry,ledgerRefusal,bindLedger,guardLedgerNavigation} from './ledger-gauge-ui.mjs';
import {prepareLedgerDisplay} from './ledger-gauge-core.mjs';
import {riverPage,riverEntry,riverRefusal,bindRiver,guardRiverNavigation} from './river-room-ui.mjs';
import {prepareRiverDisplay} from './river-room-core.mjs';
import {sorterPage,sorterEntry,bindSorter,guardSorterNavigation} from './borrowed-sorter-ui.mjs';
import {recordPage,recordRefusal,recordEntry,bindRecord,guardRecordNavigation} from './town-record-ui.mjs';
import {prepareRecordDisplay} from './town-record-core.mjs';
import {equalityPage,equalityRefusal,equalityEntry,bindEquality,guardEqualityNavigation,inequalityActive,sharedPointActive,sameStepsActive,fourPartsActive} from './equality-desk-ui.mjs';
import {prepareEqualityDisplay} from './equality-desk-core.mjs';
import {waterPage,bindWater,waterEntry,guardWaterNavigation} from './water-shares-ui.mjs';
import {hatsPage,bindHats,hatsEntry} from './which-hat-ui.mjs';
import {codesPage,bindCodes,codesEntry} from './lantern-codes-ui.mjs';
import {pathwayPage,pathwayInvitation,bindPathways} from './pathway-entry-ui.mjs';
import {linearPage,linearRefusal,bindLinear} from './linear-pathway-ui.mjs';
import {prepareLinearDisplay} from './linear-pathway-core.mjs';
import {evidenceVoicePage,bindEvidenceVoice,resetEvidenceVoiceModes,guardEvidenceNavigation} from './evidence-voice-ui.mjs';
import {preparePushDisplay} from './push-drift-ui.mjs';
import {motionPage,bindMotion} from './motion-evidence-ui.mjs';
import {frenchRoomsPage,bindFrenchRooms} from './french-rooms-ui.mjs';
import {frenchFerryPage,bindFrenchFerry,frenchFerryNotes,frenchFerryEntry,resetFrenchFerryView} from './french-ferry-ui.mjs';
import {orderedPage,orderedRefusal,orderedEntry,bindOrdered} from './ordered-sorting-ui.mjs';
import {prepareOrderedDisplay} from './ordered-sorting-core.mjs';
import {pairsPage,pairsRefusal,pairsEntry,bindPairs} from './seed-pairs-ui.mjs';
import {preparePairDisplay} from './seed-pairs-core.mjs';
import {bothPage,bothRefusal,bindBoth} from './balance-both-ui.mjs';
import {prepareBothDisplay} from './balance-both-core.mjs';
import {pricePage,priceEntry,priceRefusal,bindPrice} from './slope-equation-ui.mjs';
import {preparePriceDisplay} from './slope-equation-core.mjs';
import {keeperPages,parcelHome,keeperInvitation,bindKeeperStory,refreshKeeperVisibility} from './keeper-story-ui.mjs';
import {captureFirstSupper} from './keeper-story-core.mjs';
import {arrivalSkipsWelcome} from './story-arrivals-core.mjs';
import {arrivalPage,arrivalInvitation,bindArrival,resetArrivalVisit} from './story-arrivals-ui.mjs';
import {actTwoPage,actTwoReturn,bindActTwo} from './act-two-ui.mjs';
import {actFourRoute,actFourPage,bindActFour,actFourReturn,resetActFourView} from './act-four-ui.mjs';
import {actFiveRoute,actFivePage,bindActFive,resetActFiveView} from './act-five-ui.mjs';
import {actSixRoute,actSixPage,bindActSix,resetActSixView} from './act-six-ui.mjs';
import {actThreeRoute,actThreePage,bindActThree,actThreeInvitation,actThreeReturn,resetActThreeView} from './act-three-ui.mjs';
import {deskPage,deskEntry,bindDesk} from './keepers-desk-ui.mjs';
import {rowsPage,rowsNotes,bindRows,resetRowsVisit} from './ribbon-rows-ui.mjs';
import {offerHowto,keepOfferingHowto} from './drawn-howto.mjs';
import {shuttersPage,shuttersNotes,bindShutters,resetShuttersVisit} from './shutters-ui.mjs';
import {pilePage,pileEntry,pileNotes,bindPile,resetPileVisit} from './seed-pile-ui.mjs';
import {startingInvitation,startingNotesLink,startingFlowPage,bindStartingFlow,resetStartingFlow} from './starting-flow-ui.mjs';
import {unitsPage,unitsEntry,bindUnits,resetUnits} from './capacity-units.mjs';
import {shadowPage,shadowEntry,bindShadow,resetShadow} from './shadow-theatre-ui.mjs';
import {mirrorPathsPage,bindMirrorPaths,resetMirrorPaths} from './mirror-paths-ui.mjs';
import {poemLinesPage,bindPoemLines,resetPoemLines,poemLinesEntry} from './poem-lines-ui.mjs';
import {scalePage,bindScale,resetScaleSession} from './route-scale.mjs';
import {prepareRemainsPage,bindRemains,resetRemains} from './returning-ledger-ui.mjs';
import {bridgesPage,bridgesEntry,bindBridges,resetBridgesSession} from './sentence-bridges-ui.mjs';
import {fossilPage,fossilEntry,bindFossil,resetFossilSession} from './fossil-close-ui.mjs';
import {portionsPage,portionsEntry,bindPortions,resetPortionsSession} from './join-portions-ui.mjs';
import {pavingPage,pavingEntry,pavingRefusalPage,bindPaving} from './garden-paving-ui.mjs';
import {preflightPavingDisplay} from './garden-paving-core.mjs';
import {noticePage,noticeEntry,bindNotice} from './puppet-notice-ui.mjs';
import {labelPage,labelEntry,bindLabel,resetLabelTurn} from './exhibit-label-ui.mjs';
import {clockWalkPage,clockWalkEntry,bindClockWalk} from './courier-clock-ui.mjs';
import {lanternPage,lanternEntry,bindLantern} from './lantern-line-ui.mjs';
import {collectionPage,collectionEntry,bindCollection} from './count-collection-ui.mjs';
import {hundredthsPage,hundredthsEntry,bindHundredths} from './hundredths-ui.mjs';
import {seedPage,seedEntry,bindSeed,resetSeedTurn,resetSeedVisitBenches} from './seed-stall-ui.mjs';
import {tenthsPage,tenthsEntry,bindTenths} from './tenths-ui.mjs';
import {sortingPage,bindSorting} from './sorting-desk-ui.mjs';
import {doublePage,bindDoubleCheck} from './willow-double-ui.mjs';
import {cafeStartPanel,bindCafeStart} from './cafe-start-ui.mjs';
import {styleOf} from './style-core.mjs';
import {stylePanel,bindStylePanel} from './style-ui.mjs';
import {noteInstructionEntry} from './instruction-core.mjs';
import {willowPathPage,willowPathEntry,bindWillowPath,resetWillowVoice} from './willow-path-ui.mjs';
import {renderInstructions,instructionEntry,bindInstructions} from './instruction-ui.mjs';
import {renderBundleExchange,bundleExchangeEntry,bindBundleExchange} from './bundle-exchange-ui.mjs';
import {renderReturning,returningOrdersEntry,bindReturning} from './returning-orders-ui.mjs';
import {renderJoiningOrders,joiningOrdersEntry,bindJoiningOrders} from './joining-orders-ui.mjs';
import {ledgerSourceExamples,recordLedgerDisplay} from './joining-ledger-core.mjs';
import {joiningLedgerPage,ledgerRefusalPage,bindJoiningLedger,resetJoiningLedger} from './joining-ledger-ui.mjs';
import {renderComparison,comparisonEntry,bindComparison,preflightComparisonDisplay,comparisonExposureNotice} from './comparing-orders-ui.mjs';
import {joiningView,noteJoiningExamples} from './joining-orders-core.mjs';
import {noteBundleDisplay,noteReturningDisplay,noteComparisonDisplay,syncBundleQuestionExposure} from './bundle-broad-exposure.mjs';
import {renderFractionTrail,fractionTrailEntry,bindFractionTrail} from './fraction-trail-ui.mjs';
import {renderParcelPacking,parcelPackingEntry,bindParcelPacking} from './parcel-packing-ui.mjs';
import {wholeBatchesPage,wholeBatchesEntry,bindWholeBatches} from './whole-batches-ui.mjs';
import {townPage,townInvitation,bindTown} from './town-remembers-ui.mjs';
import {townDisplayedFactPairs} from './town-remembers-core.mjs';
import {batchDisplayedFactPairs} from './whole-batches-core.mjs';
import {bellStudioPage,bellStudioEntry,bindBellStudio} from './bell-studio-ui.mjs';
import {createBellPlayer} from './bell-studio-audio.mjs';
import {rhythmPage,rhythmEntry,bindRhythm,resetRhythmVisit} from './rhythm-ui.mjs';
import {createRhythmPlayer} from './rhythm-audio.mjs';
import {skyNotesPage,bindSkyNotes,resetSkyNotesView} from './sky-notes-ui.mjs';
import {weatherPage,talliesPage,bindWeatherTally,resetWeatherTallyVisit,weatherEntry} from './weather-tally-ui.mjs';
import {copyFramePage,bindCopyFrame,resetCopyFrame} from './copy-frame-ui.mjs';
import {squarePensActive,prepareSquarePensDisplay} from './square-pens-ui.mjs';
import {shadowYardActive,prepareShadowYardDisplay} from './shadow-yard-ui.mjs';
import {ribbonMeasurePage,bindRibbonMeasures,resetRibbonMeasures} from './ribbon-measure-ui.mjs';
import {sameGroundPage,bindSameGround,resetSameGround} from './same-ground-ui.mjs';
import {commonCutsPage,bindCommonCuts,resetCommonCuts} from './common-cuts-ui.mjs';
import {joinPiecesPage,bindJoinPieces,resetJoinPieces} from './join-pieces-ui.mjs';
import {upstreamPage,bindUpstream,resetUpstreamView} from './upstream-exchange-ui.mjs';
import {fieldStripsPage,bindFieldStrips,resetFieldStripsView,fieldStripsEntry} from './field-strips-ui.mjs';
import {gapLinePage,bindGapLine,resetGapLineView,gapLineEntry} from './gap-line-ui.mjs';
import {rodTrayPage,bindRodTray,resetRodTrayView,rodTrayEntry} from './rod-tray-ui.mjs';
import {ratioBarsPage,bindRatioBars,resetRatioBarsView,ratioBarsEntry} from './ratio-bars-ui.mjs';
import {mixingTablePage,bindMixingTable,resetMixingTableView,mixingTableEntry} from './mixing-table-ui.mjs';
import {feedingBoardPage,bindFeedingBoard,resetFeedingBoardView,feedingBoardEntry} from './feeding-board-ui.mjs';
import {twoLettersPage,bindTwoLetters,resetTwoLettersVisit,twoLettersEntry} from './two-letters-ui.mjs';
import {manifestPage,bindManifest,manifestNotes,manifestEntry,resetManifestView} from './manifest-ui.mjs';
import {riverMarketPage,bindRiverMarket,riverMarketNotes,resetRiverMarketView} from './river-market-ui.mjs';
import {pairedPage,bindPairedPoints,resetPairedVisit,pairedEntry} from './paired-points-ui.mjs';
import {estimatePage,bindEstimates,resetEstimateVisit} from './courier-estimates-ui.mjs';
import {mapSheetPage,bindMapSheet,resetMapSheetVisit} from './map-sheet-ui.mjs';
import {comparePage,bindCompare,resetCompareVisit} from './compare-records-ui.mjs';
import {travelersArchivePage,travelersArchiveEntry,bindTravelersArchive} from './travelers-archive-ui.mjs';
import {travelersArchive,noteArchiveSources} from './travelers-archive-core.mjs';
import {measuringRecipesPage,measuringRecipesEntry,bindMeasuringRecipes} from './measuring-recipes-ui.mjs';
import {measuringDeskPage,measurementEntry,bindMeasuringDesk} from './measuring-desk-ui.mjs';
import {fieldKitPage,fieldKitEntry,bindFieldKit,resetFieldKitTurn} from './field-kit-ui.mjs';
import {rainPathsPage,rainPathsEntry,bindRainPaths} from './rain-paths-ui.mjs';
import {rainDisplayExposure,noteRainDisplayExposure} from './rain-paths-core.mjs';
import {rainNotebookPage,rainNotebookEntry,bindRainNotebook} from './rain-notebook-ui.mjs';
import {noteRainNotebookExposure} from './rain-notebook-core.mjs';
import {bindRainNotebookInvitations,syncRainNotebookExposure} from './rain-notebook-bridge.mjs';
import {sharingCounterPage,sharingCounterEntry,bindSharingCounter} from './sharing-counter-ui.mjs';
import {sharingDisplayedFactPairs} from './sharing-counter-core.mjs';
import {fieldNotebookPage,fieldNotebookEntry,fieldNotebookPlanPanel,bindFieldNotebook} from './field-notebook-ui.mjs';
import {fieldNotebook,noteFieldExposure,fieldDisplayedDays} from './field-notebook-core.mjs';
import {plantStudyPage,plantStudyEntry,plantPlanPanel,bindPlantStudy} from './plant-study-ui.mjs';
import {plantStudy,setPlantDay,notePlantExposure,notePlantExposureUnknown} from './plant-study-core.mjs';
import {letterPage,letterEntry,bindLetterTrail} from './letter-trail-ui.mjs';
import {ensureLetters} from './letter-trail-core.mjs';
import {messagePage,bindMessages,guardMessageNavigation,resetMessageView} from './message-ui.mjs';
import {ensureMessages} from './message-core.mjs';
import {ensureEqualGroups,noteGroupView} from './equal-groups-core.mjs';
import {equalGroupsPage,equalGroupEntry,equalGroupPairsShown,bindEqualGroups} from './equal-groups-ui.mjs';
import {loftPage,bindLoft} from './loft-ui.mjs';
import {destinationNotes} from './notebook-sections.mjs';
import {initializeExplorerState,prepareProgressImport,MAX_IMPORT_BYTES} from './progress-transfer.mjs';
import {progressTransferPanel} from './progress-transfer-ui.mjs';
import {wordGardenPage,bindWordGarden} from './word-garden-ui.mjs';
import {riddlesPage,riddlesEntry,bindRiddles,resetMagpiePicturesVisit} from './riddles-ui.mjs';
import {connectionPairsShown} from './learning-connections.mjs';
import {connectionPanel,bindConnections} from './learning-connections-ui.mjs';
import {bindSpiral,livingHubRooms} from './living-spiral-ui.mjs';
import {adaptivePage as spiralPage,bindAdaptive} from './living-adaptive-ui.mjs';
import {adaptivePairsShown as spiralPairsShown,startAdaptiveSpiral} from './living-adaptive-core.mjs';
import {livingPage,bindLiving} from './living-ui.mjs';
import {ensurePostOffice,currentPostOffice,postOfficeView} from './post-office-core.mjs';
import {postOfficePage,postFrontRooms,bindPostOffice} from './post-office-ui.mjs';
import {notePendingBrambleFactExposure} from './post-rival.mjs';
import {ensureWorkshop} from './workshop-core.mjs';
import {workshopPage,bindWorkshop} from './workshop-ui.mjs';
import {resetRecutSession} from './ribbon-recut-ui.mjs';
import {resetGatheringBudget} from './gathering-budget-ui.mjs';
import {learningInvitations,learningExplore} from './learning-invitations.mjs';
import {orderValue} from './paris-pack-core.mjs';
import {ensureForage} from './forage-core.mjs';
import {foragePage,bindForage,foragePairsShown} from './forage-ui.mjs';
import {ensureFacts} from './facts-core.mjs';
import {factsPage,bindFacts} from './facts-ui.mjs';
import {orchardPage,bindOrchard} from './orchard-ui.mjs';
import {bindSpeech,stopSpeech,resetSpeechPreferences,setSpeechPreferences,hearButton} from './play-media.mjs';
import {ExplorerStore,EXPLORER_COLORS,EXPLORER_SYMBOLS} from './explorer-storage.mjs';
import {explorerChip,explorerPicker,explorerNotes} from './explorer-ui.mjs';
import {ensurePlantings,earnPlanting,seedOffer,plantingPage,openTasks,openNumberTaskPage,bindPlantings} from './plantings.mjs';
import {pip,dot} from './broad-art.mjs';
import {broadFeedback} from './broad-variants.mjs';
import {broadHelper,openBroadHelp,submitBroadHelp,broadHelpModelAction,renderBroadHelp} from './broad-help.mjs';
import {ensureScience,currentScience} from './science-core.mjs';
import {scienceHome,sciencePage,bindScience} from './science-ui.mjs';
import {coldWindowPage,bindColdWindow} from './cold-window-ui.mjs';
import {evidenceShelfPage,bindEvidenceShelf,resetEvidenceShelf} from './water-evidence-ui.mjs';
import {ensureCafe,nextGuest,orderFor,currentRecipe,cafeSupper} from './cafe-core.mjs';
import {renderCafe,bindCafe,resetCafeTouchView} from './cafe-ui.mjs';
import {helpers,helperLimit} from './help-content.mjs';
import {helpPage} from './help-ui.mjs';
import {isFrenchParis,isParisReadingVisit,parisHelper,parisNode,parisVisitStatus} from './paris-visit-source.mjs';
import {guides,avatars} from './companions.mjs';
import {entrances,storyNodes} from './story-content.mjs';
import {ensureGarden,currentVisit,entranceById,startVisit,resumeVisit,storyDraft,noteStorySeen,noteGardenFactExposure,submitStory,finishStoryNode,openStoryHelp,submitStoryHelp,useStoryReadingTool,editStoryOrder,submitStoryOrder} from './garden-core.mjs';
import {gardenHome,parisLanding,frenchLanding,companionLink,companionPicker,storyHub,storyPage,storyEnding,parisRecoveryPage,bindEgyptPhotoFallback} from './garden-ui.mjs';
import {areas} from './broad-content.mjs';
import {ensureBroad,areaById,itemById,beginTrail,trailQuestion,familiarity,noteBroadExposure,noteLegacyExposure,makeBroadObservation,recordTrail,instantiateBroad} from './broad-core.mjs';
import {broadHome,checkinHub,activityLibrary,trailSummary,learningMap,renderModel,adjustModel} from './broad-ui.mjs';
import {observation,recommendations,makePractice,methodLabel,describe,numericAnswer} from './core.mjs';
import {checkin,puzzles,skills} from './content.mjs';
import {mendingShedPage,mendingShedNotes,bindMendingShed,resetMendingShedView} from './mending-shed-ui.mjs';
import {lostFoundPage,lostFoundNotes,bindLostFound,resetLostFoundView} from './lost-found-ui.mjs';
import {designTablePage,designTableNotes,bindDesignTable,resetDesignTableView} from './design-table-ui.mjs';
const $=s=>document.querySelector(s), main=$('#main');
if (['/library', '/library.html'].includes(location.pathname) || location.search === '?from=world') {
 document.getElementById('return-to-world')?.removeAttribute('hidden');
}
let bellPlayer=null,rhythmPlayer=null;
const stopTones=(reason='page-change')=>{bellPlayer?.stop(reason);rhythmPlayer?.stop(reason);};
const stopBell=(reason='page-change')=>{stopLiftMotion();stopMillEnergyMotion();pauseMillFilm();pauseLiftFilm();pauseWaterFilm();pauseWaterRingFilm();stopTones(reason);stopSoundTone(reason);pauseSoundFilm();pauseRhythmSong();pauseSwitchFilm();};
const bellPlayback={play:(sequence,callbacks)=>{stopMillEnergyMotion();pauseMillFilm();pauseLiftFilm();pauseWaterFilm();pauseWaterRingFilm();stopSoundTone('other-studio');pauseSoundFilm();pauseSwitchFilm();pauseRhythmSong();rhythmPlayer?.stop('other-studio');return (bellPlayer??=createBellPlayer()).play(sequence,callbacks);},stop:stopBell};
const rhythmPlayback={play:(sequence,callbacks)=>{stopMillEnergyMotion();pauseMillFilm();pauseLiftFilm();pauseWaterFilm();pauseWaterRingFilm();stopSoundTone('other-studio');pauseSoundFilm();pauseSwitchFilm();pauseRhythmSong();bellPlayer?.stop('other-studio');return (rhythmPlayer??=createRhythmPlayer()).play(sequence,callbacks);},stop:stopBell};
document.addEventListener('click',e=>{if(e.target.closest('[data-speak],[data-preview-voice],a[href^="#"]'))stopBell('speech-or-navigation');},true);
document.addEventListener('garden-speak-request',()=>stopBell('narration-request'),true);
window.addEventListener('pagehide',()=>{stopBell('pagehide');stopSpeech();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopBell('hidden');stopSpeech();}});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let browserStorage;try{browserStorage=localStorage;}catch{}
const explorerStore=new ExplorerStore(browserStorage);
let state=explorerStore.load(),storageOK=!explorerStore.warning||explorerStore.recoveryNoticeOnly,persist=explorerStore.persist;
let choosingExplorer=explorerStore.needsChooser,creatingExplorer=false,explorerDraft={avatar:'sky',color:'gold',symbol:'leaf'},gardenSelection={selected:[],group:''};
// Spec 600: the guide's errand strip sits outside <main> and never writes.
installGuideErrands(()=>choosingExplorer?null:state);
// Spec 358: New marks follow every render and in-page re-render of main, and the top bar with them.
// The observer runs as a microtask, so marks are in place before anything reads the new page. Marking twice changes nothing.
new MutationObserver(()=>markNewRooms(document)).observe(main,{childList:true,subtree:true});
// The chosen explorer's rooms record sits in its own key, outside the notebook prefix (memory only while saving is off),
// so entering a room never changes a notebook root. A record whose notebook is gone (saving off, an explorer removed,
// everything cleared) is removed on the next render.
const roomRecords=new Map();
function sweepRooms(){try{for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k?.startsWith(roomsPrefix)&&localStorage.getItem(`number-garden-v1:${k.slice(roomsPrefix.length)}`)===null)localStorage.removeItem(k);}}catch{}}
function touchActiveRooms(route){
 sweepRooms();
 const p=explorerStore.active,key=roomsKey(p.id);
 // Read storage on every render and merge it with this page's copy, so another tab's opened rooms are kept
 // and a record held in memory while saving was off is written once saving is back on.
 let stored=null;if(explorerStore.persist){try{stored=readRooms(localStorage.getItem(key),p.createdAt);}catch{stored=null;}}
 const held=roomRecords.get(key),mine=held?.explorer===p.createdAt?held:null;
 const next=touchRooms(mergeRooms(mine,stored),route,p.createdAt);roomRecords.set(key,next);setActiveRooms(next);
 // Never recreate data another tab removed or switched off: write only beside a notebook that is still saved.
 if(explorerStore.persist&&!explorerStore.conflict&&JSON.stringify(next)!==JSON.stringify(stored)){try{if(localStorage.getItem(`number-garden-v1:${p.id}`)!==null)localStorage.setItem(key,JSON.stringify(next));}catch{}}
}
keepOfferingHowto(main,()=>choosingExplorer||location.hash==='#cafe'||main.querySelector('[data-watts-root],[data-qb-root],[data-cs-root],[data-dt-root],[data-ll-root],[data-lens-root],[data-rc-root],[data-pd-root],[data-cw-root],[data-rm-root],[data-cl-root],[data-stw-root],[data-magpie-root],[data-shared-turn-root],[data-pollen-path-root],[data-leaf-exchange-root]')?'':location.hash);
let needsExplorerInitialization=['#atlas','#journeys'].includes((location.hash||'').split('/')[0])||['#post/lost-and-found','#bac','#mercado','#almanac/sky','#library/beat','#library/long-words','#library/word-list','#library/copy','#library/endings','#library/spellings','#desk/writing','#desk/exchange','#words/endings','#words/props','#words/letterpress','#words/signs','#mill/energy','#workshop/fair','#workshop/lift','#studio/sound-window','#workshop/switch-table','#science/ice','#science/lens','#living/layers','#post/ferry','#workshop/hinge','#workshop/old-map','#workshop/copy-frame','#workshop/ribbon-measures','#workshop/design','#workshop/mending','#workshop/same-ground','#workshop/common-cuts','#workshop/join-pieces','#loft/mirrors','#loft/lines','#almanac/upstream-reply','#studio/field-strips','#desk/gaps','#desk/rods','#studio/mixing/bars','#studio/mixing','#post/codes','#post/descriptions','#post/register','#post/manifest','#living/who-eats','#science/water-shares','#studio/rhythm','#almanac/weather','#almanac/tallies'].includes(location.hash)||['pathways','learn','journeys'].includes(location.hash.slice(1).split('/')[0])||location.hash==='#begin'||location.hash==='#arrive'||location.hash==='#cafe/units'||location.hash==='#loft/shadows'||(location.hash==='#workshop/scale'&&!choosingExplorer)||!!actThreeRoute(location.hash)||!!actFourRoute(location.hash)||!!actFiveRoute(location.hash)||!!actSixRoute(location.hash);
if(!needsExplorerInitialization)initializeExplorerState(state);setSpeechPreferences(state.garden?.speech);
let progressImport={candidate:null,message:'',reading:false},importRead=0;
// Optional map data must never hold the first playable screen behind a download.
let graph=null,graphLoading=true,graphLoad=null;
function updateMapLoadNotice(){
 const notice=document.querySelector('[data-map-load-status]'),button=document.querySelector('[data-map-refresh]');
 if(!notice||!button)return;
 notice.textContent=graph?'The map is ready. Choose Show the map when you want to open it.':graphLoading?'The map data is loading. All the games are open while you wait.':'The map data is unavailable right now. You can try again or keep exploring.';
 button.disabled=graphLoading;button.textContent=graph?'Show the map':graphLoading?'Loading map data…':'Try loading the map again';
}
function loadCurriculumMap(){
 if(graphLoad)return graphLoad;
 graphLoading=true;updateMapLoadNotice();
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 graphLoad=Promise.resolve().then(async()=>{
  try{const response=await fetch('./marble-map.json',{signal:controller.signal});if(response.ok){const value=await response.json();if(Array.isArray(value?.topics)&&value.topics.length&&Array.isArray(value.dependencies))graph=value;}}
  catch{}finally{clearTimeout(timer);graphLoading=false;graphLoad=null;updateMapLoadNotice();}
 });
 return graphLoad;
}

let screen='',activity=null,active=null,practiceSession=null,routeChoice='auto',puzzleLevel=null,lastAdventure=null;
const blank=()=>({attempts:[],hinted:false,revealed:false,method:null,choice:null,input:'',error:'',exposed:false});
function storageWarning(){return explorerStore.warning||(!storageOK?'This browser cannot save progress right now. You can still explore; download notes before leaving.':'');}
function savingStatus(){return explorerStore.conflict?storageWarning():!persist?'Progress lasts only while this page stays open. Download notes before leaving.':!storageOK?'Progress could not be saved reliably. This session is still available; download notes before leaving.':'Progress is saved on this device.';}
function updateStorageNotice(){
 const message=storageWarning();let notice=main.querySelector('[data-save-warning]');
 if(message&&!notice){notice=document.createElement('p');notice.className='storage-warning';notice.dataset.saveWarning='';notice.setAttribute('role','status');main.prepend(notice);}
 if(notice){notice.replaceChildren(document.createTextNode(message));if(explorerStore.conflict){const link=document.createElement('a');link.href='#notes';link.textContent=' Open Grown-up notes to download this tab’s work.';notice.append(link);}notice.hidden=!message;}
 if(explorerStore.conflict)document.querySelectorAll('#remember,#reset,#clear-all-explorers,[data-remove-copy]').forEach(el=>el.disabled=true);
 const status=main.querySelector('[data-saving-status]');if(status)status.textContent=savingStatus();
 const homeStatus=main.querySelector('.home-save-note');if(homeStatus&&(explorerStore.conflict||!storageOK))homeStatus.textContent=savingStatus()+' Every place is open; there is no hurry.';
}
window.addEventListener('storage',event=>{if(event.storageArea!==localStorage)return;if(!explorerStore.checkForUpdates())storageOK=false;updateStorageNotice();});
function save(){storageOK=explorerStore.save(state);persist=explorerStore.persist;updateStorageNotice();}
document.addEventListener('garden-speech-preference',e=>{
  if(Object.hasOwn(state,'garden')&&(!state.garden||typeof state.garden!=='object'||Array.isArray(state.garden)))return;
  const candidate=structuredClone(state);candidate.garden??={};candidate.garden.speech=structuredClone(e.detail);
  if(!priceOptions().canExport(candidate))return;
  state.garden??={};state.garden.speech=candidate.garden.speech;save();
});
function syncDraft(){
  if(activity?.mode==='checkin')state.baseline.draft={questionId:activity.q.id,...active};
  if(activity?.mode.startsWith('broad-'))state.broad.drafts[`${activity.mode==='broad-checkin'?'checkin':'activity'}:${activity.q.id}`]={...active};
  save();
}
function array(a,b,split=false,label=`${a} rows with ${b} seeds in each row`){return `<div class="array" role="img" aria-label="${esc(label)}" style="grid-template-columns:repeat(${b},1fr)">${Array.from({length:a*b},(_,i)=>`<span class="seed${split&&Math.floor(i/b)>=5?' alt':''}"></span>`).join('')}</div>`;}
function picture(q){if(q.id==='fence')return `<svg viewBox="0 0 300 190" class="fence-picture" role="img" aria-label="A rectangle with top and bottom sides labeled 6 meters, and left and right sides labeled 4 meters"><rect x="65" y="35" width="170" height="115" rx="2" fill="#eaf4ef" stroke="#397958" stroke-width="4" stroke-dasharray="9 5"/><g fill="#183430" font-size="17" text-anchor="middle"><text x="150" y="22">6 m</text><text x="150" y="177">6 m</text><text x="31" y="99">4 m</text><text x="270" y="99">4 m</text></g></svg>`;const noun={mystery:'carrots',patchwork:'flowers',inverse:'bulbs',application:'plants',picnic:'berries'}[q.id]||'seeds';const shown=q.id==='mystery'?`Rows of ${q.b} carrots`:q.id==='patchwork'?`5 rows of yellow flowers and 2 rows of pink flowers, ${q.b} in each row`:`${q.a} rows, ${q.b} in each row`;return `${array(q.a,q.b,q.a>5,q.id==='mystery'?`${q.a} rows of ${q.b} carrots`:q.id==='patchwork'?shown:`${q.a} rows with ${q.b} ${noun} in each row`)}<p class="array-label">${shown}</p>`;}
function flower(x,y,c,n=6){let petals='';for(let k=0;k<n;k++){const t=k*2*Math.PI/n;petals+=`<circle cx="${x+Math.cos(t)*11}" cy="${y+Math.sin(t)*11}" r="8" fill="${c}"/>`;}return `<path d="M${x} ${y+6}V270" stroke="#397958" stroke-width="3"/><path d="M${x} ${y+55}q-26 -29 -28 -7q8 19 28 7M${x} ${y+35}q23 -29 27 -9q-5 19 -27 9" fill="#5b8d68"/>${petals}<circle cx="${x}" cy="${y}" r="6" fill="#183f39"/>`;}
function gardenArt(){let flowers='';for(let r=0;r<3;r++)for(let c=0;c<4;c++)flowers+=flower(98+c*69,74+r*65,['#e9b84a','#da8d8d','#abc4da'][r]);return `<div class="hero-art"><svg viewBox="0 0 440 310" aria-label="A garden of flowers arranged in three rows of four" role="img"><path d="M45 274Q220 251 395 274" fill="none" stroke="#a3bcaa" stroke-width="2"/>${flowers}<path d="M51 276h340" stroke="#183f39" stroke-width="2"/><circle cx="357" cy="41" r="19" fill="#fff" opacity=".8"/><path d="M43 169q-9 -9 -14 2q12 11 14 -2q9 -15 15 -3q-6 13 -15 3" fill="#e9b84a"/></svg><span class="art-note">What do you notice in the garden?</span></div>`;}
function heading(title,body,back=true){return `<div class="page-heading">${back?'<a href="#home" class="back"><span aria-hidden="true">←</span> Back to the garden</a>':''}<h1>${title}</h1><p>${body}</p></div>`;}
function noteInstructionArrival(){if(choosingExplorer)return;const [desk,page]=(location.hash||'').slice(1).split('/');if(page==='instructions'&&['post','loft'].includes(desk)&&noteInstructionEntry(state,desk))save();}
function navigate(hash){stopBell('navigation');if(location.hash===hash){noteInstructionArrival();render();}else location.hash=hash;}
function home(){return gardenHome(state,persist,parcelHome(state,{blocked:keeperFilmBlocked()}),explorerStore.active.id)+townInvitation(state);}
function startCheckin(){if(state.baseline.complete){navigate('#summary');return;}const q=checkin[state.baseline.index];activity={mode:'checkin',q};const draft=state.baseline.draft;active=draft?.questionId===q.id?{...blank(),...draft}:blank();
  if(draft?.questionId!==q.id&&(state.exposures?.includes(`${q.a}x${q.b}`)||state.exposures?.includes(`${q.b}x${q.a}`)))active.exposed=true;
  screen='activity';render();focusActivity();}
function checkinIntro(){if(state.baseline.complete)return summary();return `${heading('Let’s see how you think.','Sit together, grab paper or counters if you like, and take one little problem at a time.')}<section class="intro-panel"><div><h2>You bring your ideas.</h2><p>We’ll explore groups, multiplication, and a couple of garden mysteries.</p><ul class="plain-list"><li>You can draw, count, or work it out in your head.</li><li>Hints are welcome. They help us choose what to try next.</li><li>You can leave any question for another day.</li></ul><button class="primary" id="begin-checkin">${state.baseline.index||state.baseline.draft?'Continue exploring':'Let’s begin'}</button><details class="grownup-note"><summary>For grown-ups</summary><p class="tiny status-note">Notice the method as well as the answer. There is no timer.</p></details></div><div class="intro-art" aria-hidden="true">${array(3,4)}</div></section>`;}
function practiceIntro(){const r=recommendations(state);const choices=[['auto','Suggested for us'],['visual','Build equal groups'],['strategy','Connect known facts'],['facts','Make facts familiar'],['mixed','A fresh mix']];return `<section class="resume-strip"><span>Every fact from 1 × 1 through 12 × 12 is open in the multiplication garden.</span><a class="primary" href="#facts">Open the full multiplication garden</a></section>${heading('Grow a few facts.','Six little problems. Try a strategy, use a picture, and take the time you need.')}<div class="intro-panel"><div><h2>A useful place to start</h2><p>${esc(r.reason)}</p><p class="tiny">Your choice is always open.</p><div class="route-options" role="group" aria-label="Choose a practice path">${choices.map(([id,label])=>`<button class="route-choice ${routeChoice===id?'selected':''}" data-route="${id}" aria-pressed="${routeChoice===id}">${label}</button>`).join('')}</div><button id="begin-practice" class="primary">Let’s try six</button><details class="grownup-note"><summary>For grown-ups</summary><p class="tiny">Practice is recorded separately from the check-in.</p></details></div><div class="intro-art" aria-hidden="true">${array(4,3)}</div></div>`;}
function startPractice(){const questions=makePractice(state,routeChoice);state.sessions++;save();practiceSession={questions,index:0,observations:[]};activity={mode:'practice',q:questions[0]};active=blank();active.hinted=!!activity.q.strategyLead||!!activity.q.visual;if(active.hinted)markExposure();screen='activity';render();focusActivity();}
function aside(mode,q){return `<aside class="side-note"><span class="side-mark" aria-hidden="true">✿</span><h3>Thinking together</h3><p>${esc(active.attempts.at(-1)===q.answer||active.revealed?q.talk||'Can you explain the idea in your own words?':'Give time to think. Try asking “What do you notice?” or “How could you start?” Use a hint if you decide to help, so the notes can remember it.')}</p><hr><p>${mode==='checkin'?'Grown-up: after an answer, choose the description that best fits what you saw. Hints and extra tries are kept in the notes.':'A hint is an invitation to learn. Try one, then explain the idea in your own words.'}</p><a href="#notes">Open Grown-up notes</a></aside>`;}
function activityPage(){const {q,mode}=activity;const correct=active.attempts.at(-1)===q.answer;const total=mode==='checkin'?6:mode==='practice'?6:1;const i=mode==='checkin'?state.baseline.index:mode==='practice'?practiceSession.index:0;const label=mode==='checkin'?'A little check-in':mode==='practice'?'Multiplication practice':'Something to wonder';
 return `${heading(label,mode==='checkin'?'We’re noticing how you think. Every method gives us something useful to work with.':mode==='practice'?'Find a connection. Try a picture. See what makes sense.':'Read it together. You can use paper, counters, or a drawing.')}<div class="activity-layout"><section class="activity" aria-label="Math activity"><div class="activity-top"><span>${mode==='puzzle'?esc(q.tag):`${i+1} of ${total}`}</span><span class="steps" aria-hidden="true">${Array.from({length:total},(_,j)=>`<span class="step ${j<i?'done':j===i?'current':''}"></span>`).join('')}</span></div><h2>${esc(q.title)}</h2><p class="question">${esc(q.prompt)}</p>${q.visual||active.showArray?picture(q):''}${!correct?`<form id="answer-form" novalidate>${q.kind==='choice'?`<div class="choices" role="group" aria-label="Choose a number sentence">${q.choices.map((c,j)=>`<button type="button" class="choice ${active.choice===j?'selected':''}" data-choice="${j}" aria-pressed="${active.choice===j}">${esc(c)}</button>`).join('')}</div><button class="primary" type="submit">Try this idea</button>`:`<label class="answer-label" for="answer">Your answer${q.id==='fence'?' (meters)':''}</label><div class="answer-line"><input id="answer" name="answer" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" value="${esc(active.input)}" aria-describedby="answer-error"><button class="primary" type="submit">Try my answer</button></div>`}<span id="answer-error" role="alert" class="tiny">${esc(active.error)}</span></form>`:''}
 <div id="activity-feedback" aria-live="polite">${correct?`<div class="feedback success">That works. ${q.kind==='choice'?'Can you explain why?':'How did you find your answer?'}</div>`:active.attempts.length?'<div class="feedback">Let’s take another look. You can try a picture, get a hint, or skip it for now.</div>':''}</div>
 <div class="support-actions">${!active.hinted?'<button class="text-button" id="hint">A little hint</button>':''}${!q.visual&&!active.showArray?'<button class="text-button" id="show-array">Show a picture</button>':''}${!active.revealed?'<button class="text-button" id="solution">Work it out together</button>':''}</div>
 ${active.hinted?`<div class="hint"><strong>A little hint</strong><p>${esc(q.hint)}</p></div>`:''}${active.revealed?`<div class="solution"><strong>One way to think about it</strong><p>${esc(q.solution)}</p></div>`:''}
 ${correct?`<div class="observation"><fieldset><legend>How did you find it? Choose together.</legend><div class="method-grid">${[['knew','I knew it'],['worked','I worked it out'],['counted','I counted'],['together','We did it together']].map(([id,label])=>`<button type="button" class="method ${active.method===id?'selected':''}" data-method="${id}" aria-pressed="${active.method===id}">${label}</button>`).join('')}</div></fieldset><div class="next-row"><span class="tiny">Your way of thinking matters.</span><button id="next" class="primary" ${!active.method?'disabled':''}>${mode==='puzzle'?'Finish this puzzle':i===5?'See what we noticed':'Next little problem'}</button></div>${active.hinted||active.revealed||active.exposed?`<details class="grownup-note"><summary>For grown-ups</summary>${active.hinted||active.revealed?'<p class="tiny status-note">The notes will remember the support used.</p>':''}${active.exposed?'<p class="tiny status-note">A related example appeared earlier. The notes will remember that, too.</p>':''}</details>`:''}</div>`:`<div class="next-row"><button id="skip" class="text-button">Skip for now</button><a href="#home" class="text-button">${mode==='checkin'?'Take a break':'Leave this question'}</a></div>`}${mode!=='checkin'?'<p class="tiny">Leaving this question drops its unrecorded answer and tries. Earlier recorded answers stay in Grown-up notes.</p>':''}</section>${aside(mode,q)}</div>`;
}
function record(skip=false){
 if(activity.mode.startsWith('broad-')){
   const q=activity.q,kind=activity.mode==='broad-checkin'?'checkin':'activity';
   const o=makeBroadObservation(q,active,kind,skip,state);
   if(active.attempts.length||active.hinted||active.revealed||active.lessonSeen)markExposure();
   if(kind==='checkin'){recordTrail(state,o);const trail=state.broad.trails[q.area];if(trail.complete)earnPlanting(state,`walk:${q.area}:${trail.visits}`,q.area);}
   else {state.broad.activityObservations.push(o);delete state.broad.drafts[`activity:${q.id}`];lastAdventure=q;earnPlanting(state,active.participationEvent,q.area);screen='adventure-end';}
   activity=null;active=null;save();render();main.focus();window.scrollTo(0,0);return;
 }
 const q=activity.q,o=observation(q,active,active.method||'together',skip,activity.mode);if(active.exposed){o.exposed=true;o.independent=false;}if(active.attempts.length||active.hinted||active.revealed)markExposure();
 if(activity.mode==='checkin'){state.baseline.observations.push(o);state.baseline.index++;delete state.baseline.draft;if(state.baseline.index>=checkin.length){state.baseline.complete=true;activity=null;screen='';save();navigate('#summary');return;}save();startCheckin();}
 else if(activity.mode==='practice'){state.practice.push(o);practiceSession.observations.push(o);practiceSession.index++;save();if(practiceSession.index>=6){activity=null;screen='practice-end';render();main.focus();window.scrollTo(0,0);}else{activity={mode:'practice',q:practiceSession.questions[practiceSession.index]};active=blank();active.hinted=!!activity.q.strategyLead||!!activity.q.visual;if(active.hinted){markExposure();save();}render();focusActivity();}}
 else {state.puzzles.push(o);save();const saved=q;activity=null;screen='puzzle-end';renderPuzzleEnd(saved,o);}
}
function noteRows(){return skills.map(([skill,label])=>{const obs=state.baseline.observations.filter(o=>o.skill===skill);return `<div class="skill-row"><strong>${label}</strong>${obs.length?obs.map(o=>`<p>${esc(o.label)}: ${esc(describe(o))}${o.exposed?' (a related example was seen earlier)':''}.</p>`).join(''):'<p>Not explored yet.</p>'}</div>`;}).join('');}
function summary(){const r=recommendations(state);return `${heading('Here’s what we noticed.','A few observations to help us choose what to try next.')}<section class="summary-callout"><h2>There’s room to grow and explore.</h2><p>${esc(r.reason)}</p><div class="summary-links"><a class="primary" href="#practice">Try a little practice</a><a class="secondary" href="#puzzles">Choose an interesting problem</a></div></section><div class="notes-grid"><section class="panel"><h2>Our check-in observations</h2>${noteRows()}</section><section class="panel"><h2>For your next little session</h2><ul class="plain-list"><li>Pick a small practice set, then choose a puzzle that looks interesting.</li><li>Ask “How did you work that out?” and give time for an explanation.</li><li>Try a fresh example on another day to see what stayed with you.</li></ul><p class="tiny">Only six tasks were sampled. A correct answer can come from different methods. Skips mean “not explored,” and one tricky task is not a verdict about a skill.</p><a href="#notes">See the details in Grown-up notes</a></section></div>`;}
function practiceEnd(){const obs=practiceSession?.observations||[];return `${heading('A little practice, planted.','You tried six problems. That is a good place to pause.')}<div class="summary-callout"><h2>What did you notice?</h2><p>Was there a fact you could connect to something you already knew? Talk about one idea you want to keep.</p><div class="summary-links"><a href="#puzzles" class="primary">Find something to wonder</a><a href="#practice" class="secondary">Choose another practice set</a><a href="#home" class="text-button">Take a break</a></div></div><details class="panel"><summary>See this practice session together</summary>${obs.map(o=>`<div class="evidence-item"><strong>${esc(o.label)}</strong><p>${esc(describe(o))}</p></div>`).join('')}</details>`;}
function puzzlePage(){const rec=recommendations(state);const level=puzzleLevel||rec.suggestion;const opts=[['gentle','Small wonders'],['curious','Curious connections'],['stretch','A bigger stretch']];return `${heading('Something to wonder.','Interesting problems belong here from the start. Choose whichever catches your eye.')}<p class="tiny">${puzzleLevel?'Your chosen path':`Suggested starting path: ${opts.find(([id])=>id===level)[1]}`}. Every path is open.</p><div class="level-options" role="group" aria-label="Choose puzzles">${opts.map(([id,label])=>`<button class="level-choice ${id===level?'selected':''}" data-level="${id}" aria-pressed="${id===level}">${label}</button>`).join('')}</div><div class="puzzle-grid">${puzzles.filter(q=>q.level===level).map(q=>`<article class="puzzle-card"><div class="puzzle-art" aria-hidden="true">${puzzleArt(q.id)}</div><span class="tag">${q.tag}</span><h2>${q.title}</h2><p>${q.prompt}</p><button class="secondary" data-puzzle="${q.id}">Explore this one</button></article>`).join('')}</div>`;}
function evidence(o){return `<div class="evidence-item"><strong>${esc(o.label||o.questionId)}: ${esc(describe(o))}</strong><p>${esc(o.prompt)}</p><p>${o.status==='skipped'?'Skipped without an answer.':`Answers tried: ${o.attempts.map(a=>esc(o.questionId==='strategy'?checkin[1].choices[a]??a:a)).join(', ')||'None'}.`}${o.method?` Method: ${esc(methodLabel[o.method]||o.method)}.`:''}${o.hinted?' Hint or picture used.':''}${o.revealed?' Worked example opened.':''}${o.exposed?' Related example seen earlier.':''}</p></div>`;}
function notes(){const rec=recommendations(state);return `${heading('Grown-up notes','A record of individual tasks across the garden. All observations stay in this browser.')}<p><a href="#atlas" data-grownup-atlas-entry>Browse the learning atlas</a></p>${explorerNotes(explorerStore)}${writingNotes(state)}${seedExchangeNotes(state)}${parcelLabelsNotes(state)}${manifestNotes(state)}${riverMarketNotes(state)}${marketSignsNotes(state)}${stainedMapNotes(state)}${endingsShelfNotes(state)}${mendingShedNotes(state)}${pipsCopyNotes(state)}${wordListShelfNotes(state)}${longWordNotes(state)}${beatBenchNotes(state)}${lostFoundNotes(state)}${designTableNotes(state)}${frenchFerryNotes(state)}${wordRoomNotes(state)}${pileNotes(state)}${shuttersNotes(state)}${rowsNotes(state)}${startingNotesLink()}${cafeStartPanel(state)}${stylePanel(state)}${progressTransferPanel(progressImport,persist)}${destinationNotes(state,graph)}<div class="warning">${state.baseline.complete?'The original multiplication check-in is complete.':state.baseline.index?`The check-in is partly complete (${state.baseline.index} of 6 recorded).`:'The original multiplication check-in has not started.'} This small, untimed sample cannot establish a grade level or class readiness. “Worked it out” is positive evidence of reasoning; it is different from recalling a fact.</div><div class="notes-grid"><section class="panel"><h2>Original multiplication snapshot</h2>${noteRows()}${!state.baseline.complete?'<p class="status-note"><a href="#multiplication">Start or continue the check-in</a></p>':''}</section><section class="panel"><h2>What to try next</h2><p>${esc(rec.reason)}</p><p>Use a small practice set and keep an interesting problem alongside it. Ask which part felt comfortable and which part you would like to understand better.</p><p>For another session, use different examples. A single independent answer is an observation, not a mastery label.</p><div class="summary-links"><a href="#practice" class="secondary">Choose practice</a><a href="#puzzles" class="secondary">Choose a puzzle</a></div></section></div><details class="panel"><summary>Check-in details (${state.baseline.observations.length} recorded)</summary>${state.baseline.observations.length?state.baseline.observations.map(evidence).join(''):'<p>No answers have been recorded. Begin with a few questions together.</p>'}</details><details class="panel"><summary>Practice details (${state.practice.length} recorded)</summary><p class="tiny">These are learning attempts, kept separate from the check-in.</p>${state.practice.length?state.practice.map(evidence).join(''):'<p>No practice yet. A fresh mix is available even without a check-in.</p>'}</details><details class="panel"><summary>Puzzle details (${state.puzzles.length} recorded)</summary>${state.puzzles.length?state.puzzles.map(evidence).join(''):'<p>No puzzles recorded yet. Every puzzle path is open.</p>'}</details><section class="panel" style="margin-top:24px"><h2>Keep our place?</h2><label class="remember-label"><input type="checkbox" id="remember" ${persist?'checked':''}> Remember progress in this browser</label><p class="tiny status-note"><span data-saving-status>${esc(savingStatus())}</span> Switching this off removes all explorer saves, earlier shared saves, and kept copies from this device. Current sessions stay open in memory; download anything you want to keep first.</p></section><div class="notes-actions"><button class="secondary" id="download">Download our notes</button><button class="text-button" id="reset">Clear this explorer’s progress</button></div><p class="status-note">A download contains these observations, not a child’s name. Clearing this explorer leaves the other explorers in place. It cannot remove a file you already downloaded.</p>`;}
function markExposure(){
  if(!activity?.q)return;
  const q=activity.q;
  if(activity.mode.startsWith('broad-'))noteBroadExposure(state,q,activity.mode==='broad-checkin'?'checkin':'activity');
  const pairs=[];
  if(q.facts?.length)pairs.push(...q.facts);
  if(q.fact&&!pairs.some(p=>p[0]===q.fact[0]&&p[1]===q.fact[1]))pairs.push(q.fact);
  if(!q.fact&&!q.facts?.length&&Number.isFinite(q.a)&&Number.isFinite(q.b))pairs.push([q.a,q.b]);
  const model=active?.model||q.model;
  if(model?.type==='array'&&(activity.mode==='broad-activity'||active?.modelUsed||active?.showArray))pairs.push([model.rows,model.cols]);
  for(const pair of pairs){
    noteLegacyExposure(state,pair);noteGardenFactExposure(state,pair);
    state.exposures??=[];const key=`${pair[0]}x${pair[1]}`;
    if(!state.exposures.includes(key))state.exposures.push(key);
    const draft=state.baseline.draft,savedQuestion=draft&&checkin.find(t=>t.id===draft.questionId);
    if(activity.mode!=='checkin'&&savedQuestion&&((savedQuestion.a===pair[0]&&savedQuestion.b===pair[1])||(savedQuestion.a===pair[1]&&savedQuestion.b===pair[0])))draft.exposed=true;
  }
}
function openBroad(q,mode){
  if(activity?.q.id===q.id&&activity.mode===mode){const saved=state.broad.drafts[`${mode==='broad-checkin'?'checkin':'activity'}:${q.id}`];if(saved?.knownFact)active.knownFact=true;syncBundleQuestionExposure(state,activity.q,active);return;}
  q=instantiateBroad(state,q,mode,explorerStore.active.id);
  activity={q,mode};const key=`${mode==='broad-checkin'?'checkin':'activity'}:${q.id}`;
  const draft=state.broad.drafts[key];
  active=draft?{...blank(),...draft}:{...blank(),...familiarity(state,q)};
  syncBundleQuestionExposure(state,q,active);
  active.question=q;active.variant=q.variant||null;
  if(!active.participationEvent){state.plantings.nextVisit++;active.participationEvent=`adventure:${q.id}:${state.plantings.nextVisit}`;}
  if(mode==='broad-activity'){active.lessonSeen=true;markExposure();}
  syncDraft();
}
function beginJourney(){
  if(!state.broad.journey?.active)state.broad.journey={ids:areas.map(a=>a.id),index:0,active:true};
  const j=state.broad.journey;save();navigate(`#checkin/${j.ids[j.index]}`);
}
function broadActivityPage(){
 const {q,mode}=activity,learning=mode==='broad-activity',correct=active.attempts.at(-1)===q.answer,trail=state.broad.trails[q.area];
 if(active.helper?.open)return renderBroadHelp(q,active);
 const hear=(text,label='Hear it')=>hearButton(text,label),feedback=active.attempts.length?broadFeedback(q,active.attempts.at(-1)).message:'';
 const childLesson=q.childLesson||'Try Pip’s example together. Then bring your own idea to a new question.';
 const exampleOpen=active.exampleOpen??false;
 const model=learning?`<details class="broad-example" id="broad-example" ${exampleOpen?'open':''}><summary>Pip’s example · tap to explore</summary>${renderModel(q,active,true,{mode:'activity'})}</details>`:q.showModel||active.showArray?renderModel(q,active,!!active.showArray,{mode:'checkin'}):'';
 return `<div class="activity-layout"><section class="activity broad-activity" aria-label="Math activity"><div class="activity-top"><span>${learning?'An adventure together':`Garden walk · ${trail.index+1} of 2`}</span><span class="broad-friends" aria-hidden="true">${pip('wave')}${dot(correct?'cheer':active.attempts.length?'puzzled':'think')}</span></div><h2>${esc(q.title)}</h2>${learning?`<p class="broad-lesson-summary">${esc(childLesson)}</p><details class="broad-idea"><summary>Read Pip’s idea</summary><p>${esc(childLesson)}</p>${hear(childLesson,'Hear Pip’s idea')}<details class="lesson"><summary>For grown-ups</summary><p>${esc(q.lesson)}</p>${hear(q.lesson,'Hear the teaching idea')}</details></details>`:''}${learning?model:''}<div class="broad-question-group">${learning?'<h3>Your turn</h3>':''}<p class="question">${esc(q.prompt)}</p>${hear(q.say||q.prompt,'Hear the question')}</div>${learning?'':model}
 ${!correct?`<form id="answer-form" novalidate>${q.kind==='choice'?`<div class="choices" role="group" aria-label="Choose an answer">${q.choices.map((c,i)=>`<button type="button" class="choice ${active.choice===i?'selected':''}" data-choice="${i}" aria-pressed="${active.choice===i}">${esc(c)}</button>`).join('')}</div><button class="primary" type="submit">Try this idea</button>`:`<label class="answer-label" for="answer">Your answer</label><div class="answer-line"><input id="answer" name="answer" type="text" inputmode="numeric" autocomplete="off" value="${esc(active.input)}" aria-describedby="answer-error"><button class="primary" type="submit">Try my answer</button></div>`}<span id="answer-error" role="alert" class="tiny">${esc(active.error)}</span></form>`:''}
 <div id="activity-feedback" aria-live="polite">${correct?`<div class="feedback success broad-celebration">${dot('cheer')}<span>That works. What helped you find it?</span><span class="sprout" aria-hidden="true">❧</span></div>`:feedback?`<div class="feedback">${esc(feedback)}${hear(feedback,'Hear this idea')}</div>`:''}</div><div class="support-actions">${!active.hinted?'<button id="hint"><span aria-hidden="true">✧</span> A little hint</button>':''}${!active.stepsSeen?'<button id="broad-first-step"><span aria-hidden="true">↗</span> Show me the first step</button>':''}<button id="broad-smaller-example"><span aria-hidden="true">▦</span> A smaller example</button>${!learning&&!active.showArray?'<button id="show-array"><span aria-hidden="true">◐</span> Play with a picture</button>':''}${!active.revealed?'<button id="solution"><span aria-hidden="true">☷</span> Work it out together</button>':''}</div>
 ${active.hinted?`<div class="hint"><strong>A little hint</strong><p>${esc(q.hint)}</p>${hear(q.hint,'Hear the hint')}</div>`:''}${active.stepsSeen?`<div class="support-step"><strong>A place to start</strong>${(q.steps||[]).map(step=>`<p>${esc(step)}</p>${hear(step,'Hear the first step')}`).join('')}</div>`:''}${active.revealed?`<div class="solution"><strong>One way to think about it</strong><p>${esc(q.solution)}</p>${hear(q.solution,'Hear this way')}</div>`:''}
 ${correct?`<fieldset><legend>How did you find it? Choose together.</legend><div class="method-grid">${[['knew','I knew it'],['worked','I worked it out'],['counted','I counted'],['together','We did it together']].map(([id,label])=>`<button class="method ${active.method===id?'selected':''}" data-method="${id}" aria-pressed="${active.method===id}">${label}</button>`).join('')}</div></fieldset><div class="next-row"><a href="#numbers" class="text-button">Take a break</a><button id="next" class="primary" ${!active.method?'disabled':''}>${learning?'Keep this idea':trail.index===1?'See what we noticed':'Try the next question'}</button></div>`:`<div class="next-row"><button id="skip" class="text-button">Skip for now</button><a href="#numbers" class="text-button">Take a break</a></div>`}</section><aside class="side-note">${dot(correct?'cheer':'think')}<h3>Dot wonders…</h3><p>${esc(correct||active.revealed?q.talk:'What do you notice? Can you show Pip where you might start?')}</p>${hear(correct||active.revealed?q.talk:'What do you notice? Can you show Pip where you might start?','Hear Dot’s question')}<hr><details class="grownup-note"><summary>For grown-ups</summary><p class="tiny">Notice the method as well as the answer. Every kind of trying is welcome.</p><a href="#map/${q.topicId}">See the learning connection</a></details></aside></div>`;
}
function adventureEnd(){return `${heading('An idea to take with you.','You made time for some mathematical wondering.')}<section class="summary-callout"><h2>${esc(lastAdventure.title)}</h2><p>${esc(lastAdventure.wonder)}</p><p class="tiny">Talk, draw, build, or try it another way.</p><div class="summary-links"><a class="primary" href="#activities/${lastAdventure.area}">More in this garden</a><a class="secondary" href="#checkin">Choose a garden walk</a><a href="#home" class="text-button">Take a break</a></div><details class="grownup-note"><summary>For grown-ups</summary><p class="tiny">This question is for exploring together. The app does not score explanations.</p></details></section>${seedOffer(state)}`;}
function syncFieldPlantExposure(view=null){
 const displayed=view?fieldDisplayedDays(state,view):null;
 if(displayed&&(displayed.days.length||displayed.unknown))noteFieldExposure(state,displayed.days,displayed.unknown);
 const notebook=fieldNotebook(state);
 if(!notebook||notebook.exposureUnknown||displayed?.unknown)notePlantExposureUnknown(state);
 for(const day of new Set([...(notebook?.exposedDays||[]),...(displayed?.days||[])]))notePlantExposure(state,day);
}
function exposeRain(exposure){noteRainDisplayExposure(state,exposure);exposeStoryFacts({facts:exposure.facts});save();}
function render(){
  stopTownFilm();
  stopMillFilm();
  stopLiftFilm();
  stopWaterFilm();
  stopWaterRingFilm();
  stopSoundFilm();
  stopSwitchFilm();
  stopRhythmSong();
  stopBell('render');stopSpeech();
  // Spec 322 §4: the explorer's look, set before any route returns early.
  if(!choosingExplorer&&styleOf(state)==='field-journal')document.documentElement.dataset.style='field-journal';else delete document.documentElement.dataset.style;
  const hash=location.hash||'#home', [root,slug,detail]=hash.slice(1).split('/');
  if(hash==='#willowbank')return location.replace('/world/');
  // Spec 358: first use, a new day and opening a room, only for the chosen explorer.
  if(choosingExplorer||root==='atlas')setActiveRooms(null);else touchActiveRooms(hash);
  if(root!=='atlas'||choosingExplorer)resetGrownupAtlas();
  let cafeOfferPairs=null;
  if(hash!=='#words/signs'||choosingExplorer)resetMarketSignsView();
  if(hash!=='#words/letterpress'||choosingExplorer)resetLetterpressView();
  if(choosingExplorer)resetCafeTouchView();
  if(hash!=='#workshop/old-map'||choosingExplorer)resetMapReading();
  if(hash!=='#mill/energy'||choosingExplorer)resetMillEnergy();
  if(hash!=='#workshop/fair'||choosingExplorer)resetQuestionBench();
  if(root!=='learn'||slug!=='english'||choosingExplorer)resetEvidenceVoiceModes();
  if(hash!=='#living/bodies'||choosingExplorer)resetCellStudio();
  if(hash!=='#living/layers'||choosingExplorer)resetLivingLayers();
  if(hash!=='#science/lens'||choosingExplorer)resetLensBench();
  if(hash!=='#workshop/lift'||choosingExplorer)resetLiftYard();
  if(hash!=='#studio/sound-window'||choosingExplorer)resetSoundWindow();
  if(hash!=='#workshop/switch-table'||choosingExplorer)resetSwitchTable();
  if(hash!=='#science/ice'||choosingExplorer){resetWaterPhase();resetDiffusionTray();}
  if(hash!=='#post/ferry'||choosingExplorer)resetFerryVisit();
  if(hash!=='#workshop/hinge'||choosingExplorer)resetHingeVisit();
  if(hash!=='#workshop/copy-frame'||choosingExplorer)resetCopyFrame();
  if(hash!=='#workshop/ribbon-measures'||choosingExplorer)resetRibbonMeasures();
  if(hash!=='#post/lost-and-found'||choosingExplorer)resetLostFoundView();
  if(hash!=='#workshop/design'||choosingExplorer)resetDesignTableView();
  if(hash!=='#workshop/mending'||choosingExplorer)resetMendingShedView();
  if(hash!=='#workshop/same-ground'||choosingExplorer)resetSameGround();
  if(hash!=='#workshop/common-cuts'||choosingExplorer)resetCommonCuts();
  if(hash!=='#workshop/join-pieces'||choosingExplorer)resetJoinPieces();
  if(hash!=='#loft/mirrors'||choosingExplorer)resetMirrorPaths();
  if(hash!=='#loft/lines'||choosingExplorer)resetPoemLines();
  if(hash!=='#almanac/upstream-reply'||choosingExplorer)resetUpstreamView();
  if(hash!=='#studio/field-strips'||choosingExplorer)resetFieldStripsView();
  if(hash!=='#desk/gaps'||choosingExplorer)resetGapLineView();
  if(hash!=='#desk/rods'||choosingExplorer)resetRodTrayView();
  if(hash!=='#studio/mixing/bars'||choosingExplorer)resetRatioBarsView();
  if(hash!=='#studio/mixing'||choosingExplorer)resetMixingTableView();
  if(hash!=='#living/who-eats'||choosingExplorer)resetFeedingBoardView();
  if(hash!=='#post/register'||choosingExplorer)resetTwoLettersVisit();
  if(hash!=='#post/manifest'||choosingExplorer)resetManifestView();
  if(hash!=='#bac'||choosingExplorer)resetFrenchFerryView();
  if(hash!=='#mercado'||choosingExplorer)resetRiverMarketView();
  if(hash!=='#learn/math/paired'||choosingExplorer)resetPairedVisit();
  if(hash!=='#learn/math/estimates'||choosingExplorer)resetEstimateVisit();
  if(hash!=='#learn/math/map-sheet'||choosingExplorer)resetMapSheetVisit();
  if(hash!=='#learn/math/compare-records'||choosingExplorer)resetCompareVisit();
  if(!['#almanac/weather','#almanac/tallies'].includes(hash)||choosingExplorer)resetWeatherTallyVisit();
  if(hash!=='#almanac/sky'||choosingExplorer)resetSkyNotesView();
  if(hash!=='#studio/rhythm'||choosingExplorer)resetRhythmVisit();
  const scaleBench=hash==='#workshop/scale';
  if(!scaleBench||choosingExplorer)resetScaleSession();
  const remainsBench=hash==='#numbers/return/ledger';
  if(!remainsBench||choosingExplorer)resetRemains();
  const bridgesBench=hash==='#loft/bridges';
  if(!bridgesBench||choosingExplorer)resetBridgesSession();
  if(root!=='numbers'||slug!=='join'||detail!=='ledger'||choosingExplorer)resetJoiningLedger();
  if(root!=='science'||slug!=='evidence'||choosingExplorer)resetEvidenceShelf();
  if(root!=='numbers'||slug!=='seeds'||choosingExplorer)resetSeedTurn();
  if(hash!=='#numbers/seeds'||choosingExplorer)resetSeedVisitBenches();
  if(hash!=='#riddles'||choosingExplorer)resetMagpiePicturesVisit();
  if(root!=='field'||choosingExplorer)resetFieldKitTurn();
  if(root!=='numbers'||slug!=='path')resetWillowVoice();
  if(root!=='archive'||slug!=='labels'||choosingExplorer)resetLabelTurn();
  if(root!=='workshop'||slug!=='recut'||choosingExplorer)resetRecutSession();
  if(root!=='workshop'||slug!=='budget'||choosingExplorer)resetGatheringBudget();
  if(root!=='cafe'||slug!=='portions'||choosingExplorer)resetPortionsSession();
  if(root!=='living'||slug!=='fossils'||choosingExplorer)resetFossilSession();
  const pileBench=hash==='#orchard/games',shuttersBench=hash==='#orchard/games/shutters',rowsBench=hash==='#orchard/games/rows';
  if(!rowsBench||choosingExplorer)resetRowsVisit();
  if(!shuttersBench||choosingExplorer)resetShuttersVisit();
  if(!pileBench||choosingExplorer)resetPileVisit();
  const groupBench=['cafe','post'].includes(root)&&slug==='groups',groupPlace=root==='cafe'?'cafe':'bramble';
  const messageBench=['post','loft'].includes(root)&&slug==='messages';
  const letterBench=['post','loft'].includes(root)&&slug==='letters',instructionBench=['post','loft'].includes(root)&&slug==='instructions';
  const fossilBench=root==='living'&&slug==='fossils',portionsBench=root==='cafe'&&slug==='portions',fractionBench=root==='cafe'&&slug==='fractions',bundleBench=root==='numbers'&&slug==='exchange',returnBench=root==='numbers'&&slug==='return'&&!remainsBench,joiningBench=root==='numbers'&&slug==='join'&&detail!=='ledger',joiningLedgerBench=root==='numbers'&&slug==='join'&&detail==='ledger',comparisonBench=root==='numbers'&&slug==='compare',tenthsBench=root==='numbers'&&slug==='tenths',hundredthsBench=root==='numbers'&&slug==='hundredths',seedBench=root==='numbers'&&slug==='seeds';
  const clockWalkBench=root==='post'&&slug==='clock-walk',pavingBench=root==='numbers'&&slug==='paving';
  const collectionBench=root==='living'&&slug==='collection',lanternBench=root==='numbers'&&slug==='lanterns',noticeBench=root==='loft'&&slug==='printer';
  if(root==='atlas'){
    routeHeader();
    if(choosingExplorer){main.innerHTML=explorerPicker(explorerStore,explorerDraft,creatingExplorer);updateStorageNotice();bindExplorers();return;}
    const atlasBook=state,atlasOwner=explorerStore.active.id;
    showGrownupAtlas(main,{hash,isActive:()=>!choosingExplorer&&state===atlasBook&&explorerStore.active.id===atlasOwner&&location.hash===hash,afterRender:bindSpeech});
    updateStorageNotice();$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());return;
  }
  const sixthRoute=actSixRoute(hash);
  if(sixthRoute){
    routeHeader('#storm');if(choosingExplorer)resetActSixView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):actSixPage(state,{...sixthRoute,owner:explorerStore.active.id,blocked:keeperFilmBlocked()});updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindActSix(state,actFourContext());bindSpeech();}return;
  }
  const fifthRoute=actFiveRoute(hash);
  if(fifthRoute){
    routeHeader('#storm');if(choosingExplorer)resetActFiveView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):actFivePage(state,{...fifthRoute,blocked:keeperFilmBlocked()});updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindActFive(state,actFourContext());bindActSix(state,actFourContext());bindSpeech();}return;
  }
  const fourthRoute=actFourRoute(hash);
  if(fourthRoute){
    routeHeader('#storm');if(choosingExplorer)resetActFourView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):actFourPage(state,{...fourthRoute,owner:explorerStore.active.id,blocked:keeperFilmBlocked()});updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindActFour(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK,message:savingStatus()};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});bindActFive(state,actFourContext());bindActSix(state,actFourContext());bindSpeech();}return;
  }
  const thirdRoute=actThreeRoute(hash);
  if(thirdRoute){
    routeHeader('#storm');if(choosingExplorer)resetActThreeView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):actThreePage(state,{...thirdRoute,owner:explorerStore.active.id,blocked:keeperFilmBlocked()});updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindActFour(state,actFourContext());bindActFive(state,actFourContext());bindActSix(state,actFourContext());bindActThree(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK,message:savingStatus()};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});bindSpeech();}return;
  }
  if(hash==='#desk/writing'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):writingPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindWriting(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK};},render,stopSpeech,stopSound:stopBell,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});bindSpeech();}return;
  }
  if(hash==='#desk/exchange'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):seedExchangePage(state,explorerStore.active.id)+actThreeReturn(state,'seeds');updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindSeedExchange(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK};},render,stopSpeech,stopSound:stopBell,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});bindSpeech();}return;
  }
  if(hash==='#library/beat'){
    routeHeader();if(choosingExplorer)resetBeatBenchView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):beatBenchPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindBeatBench(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK,message:savingStatus()};},render,stopSpeech,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});const notice=main.querySelector('[data-bb-saving]');if(notice&&(!persist||!storageOK||explorerStore.conflict))notice.textContent=savingStatus();}return;
  }
  if(hash==='#library/long-words'){
    routeHeader();if(choosingExplorer)resetLongWordView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):longWordPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindLongWord(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK,message:savingStatus()};},render,stopSpeech,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});const notice=main.querySelector('[data-lww-saving]');if(notice&&(!persist||!storageOK||explorerStore.conflict))notice.textContent=savingStatus();bindSpeech();}return;
  }
  if(hash==='#library/word-list'){
    routeHeader();if(choosingExplorer)resetWordListShelfView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):wordListShelfPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindWordListShelf(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK,message:savingStatus()};},render,stopSpeech,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});const notice=main.querySelector('[data-wls-saving]');if(notice&&(!persist||!storageOK||explorerStore.conflict))notice.textContent=savingStatus();bindSpeech();}return;
  }
  if(hash==='#library/copy'){
    routeHeader();if(choosingExplorer)resetPipsCopyView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):pipsCopyPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindPipsCopy(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK,message:savingStatus()};},render,stopSpeech,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});const notice=main.querySelector('[data-pc-saving]');if(notice&&(!persist||!storageOK||explorerStore.conflict))notice.textContent=savingStatus();bindSpeech();}return;
  }
  if(hash==='#library/endings'){
    routeHeader();if(choosingExplorer)resetEndingsShelfView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):endingsShelfPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindEndingsShelf(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK,message:savingStatus()};},render,stopSpeech,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});const notice=main.querySelector('[data-es-saving]');if(notice&&(!persist||!storageOK||explorerStore.conflict))notice.textContent=savingStatus();bindSpeech();}return;
  }
  if(hash==='#library/spellings'){
    routeHeader();if(choosingExplorer)resetStainedMapView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):stainedMapPage(state,explorerStore.active.id,(guides.find(g=>g.id===state.garden?.guide)||guides[0]).name);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindStainedMap(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK,message:savingStatus()};},render,stopSpeech,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});const notice=main.querySelector('[data-sm-saving]');if(notice&&(!persist||!storageOK||explorerStore.conflict))notice.textContent=savingStatus();bindSpeech();}return;
  }
  if(hash==='#words/signs'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):marketSignsPage(state,explorerStore.active.id,(guides.find(g=>g.id===state.garden?.guide)||guides[0]).name);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindMarketSigns(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK};},render,stopSpeech,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});}return;
  }
  if(hash==='#words/letterpress'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):letterpressPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindLetterpress(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,render,stopSpeech});}return;
  }
  if(hash==='#words/props'){
    routeHeader();
    if(choosingExplorer)resetWordRoomView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):wordRoomPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindWordRoom(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK};},render,stopSpeech,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});}return;
  }
  if(hash==='#words/endings'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):parcelLabelsPage(state);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindParcelLabels(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK};},render,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});bindSpeech();}return;
  }
  if(root==='journeys'){
    routeHeader();
    const ready=choosingExplorer?{ok:false,changed:false}:prepareJourneyDisplay(state,explorerStore.active.id,{canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});
    if(ready.changed)save();main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):learningJourneysPage(state,explorerStore.active.id,{ready:ready.ok});updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindLearningJourneys(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,render});bindSpeech();}return;
  }
  const plantBench=root==='living'&&slug==='plants',fieldBench=root==='living'&&slug==='notebook'&&detail!=='rain',rainNotebookBench=root==='living'&&slug==='notebook'&&detail==='rain',sharingBench=root==='cafe'&&slug==='sharing',rainBench=root==='science'&&slug==='rain',measureBench=root==='science'&&slug==='measure',recipeBench=root==='cafe'&&slug==='recipes',packingBench=root==='post'&&slug==='packing',sortingBench=root==='post'&&slug==='sorting',doubleBench=root==='post'&&slug==='double-check',batchBench=root==='cafe'&&slug==='batches',labelBench=root==='archive'&&slug==='labels',archiveBench=root==='archive',bellBench=root==='studio'&&slug==='bells';
  if(hash==='#workshop/old-map'){
    routeHeader('#workshop');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):mapReadingPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindMapReading(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/old-map',save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#science/lens'){
    routeHeader('#science');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):lensBenchPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{
      $('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());
      bindLensBench(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#science/lens',save:()=>{save();return {enabled:persist,ok:storageOK,message:explorerStore.warning};},canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,render,focus:focusElement,navigate,stopSpeech,stopSound:stopBell});
      bindSpeech();
    }return;
  }
  if(hash==='#living/layers'){
    routeHeader('#living');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):livingLayersPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{
      $('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());
      bindLivingLayers(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#living/layers',save:()=>{save();return {enabled:persist,ok:storageOK,message:explorerStore.warning};},canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,render,focus:focusElement,navigate,stopSpeech,stopSound:stopBell});
      bindSpeech();
    }return;
  }
  if(hash==='#living/bodies'){
    routeHeader('#living');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):cellStudioPage(state,explorerStore.active.id);
    const legacy=main.querySelector('[data-cs-host]'),cellBook=state,cellOwner=explorerStore.active.id;
    if(!choosingExplorer&&legacy){
      const pairs=connectionPairsShown(state,'living');if(pairs.length){exposeStoryFacts({facts:pairs});save();}
      legacy.insertAdjacentHTML('beforeend',plantStudyEntry()+fieldNotebookEntry()+collectionEntry()+rainNotebookEntry()+connectionPanel(state,'living'));
      offerHowto(main,hash);
    }
    updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{
      $('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());
      bindCellStudio(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#living/bodies',save:()=>{save();return {enabled:persist,ok:storageOK,message:explorerStore.warning};},canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,render,focus:focusElement,navigate,stopSpeech,stopSound:stopBell});
      if(legacy)bindConnections(state,{save,render,navigate,focus:focusElement,isCurrent:()=>legacy.isConnected&&!choosingExplorer&&state===cellBook&&explorerStore.active.id===cellOwner&&location.hash==='#living/bodies'});
      bindSpeech();
    }return;
  }
  if(hash==='#workshop/fair'){
    routeHeader('#workshop');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):questionBenchPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindQuestionBench(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/fair',save:()=>{save();return {enabled:persist,ok:storageOK,message:explorerStore.warning};},canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,render,focus:focusElement,navigate,stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#mill/energy'){
    routeHeader('#workshop');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):millEnergyPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindMillEnergy(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#mill/energy',save:()=>{save();return {enabled:persist,ok:storageOK};},canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,render,stopSpeech,stopSound:stopBell,beforeMovie:()=>{stopMillEnergyMotion();stopLiftMotion();pauseLiftFilm();pauseWaterFilm();pauseWaterRingFilm();stopTones('mill-film');pauseRhythmSong();pauseSwitchFilm();pauseSoundFilm();stopSoundTone('mill-film');stopSpeech();}});bindSpeech();}return;
  }
  if(hash==='#workshop/lift'){
    routeHeader('#workshop');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):liftYardPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindLiftYard(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/lift',render,stopSpeech,stopSound:stopBell,beforeMovie:()=>{pauseMillFilm();stopMillEnergyMotion();stopLiftMotion();pauseWaterFilm();pauseWaterRingFilm();stopTones('lift-film');pauseRhythmSong();pauseSwitchFilm();pauseSoundFilm();stopSoundTone('lift-film');stopSpeech();}});bindSpeech();}return;
  }
  if(hash==='#studio/sound-window'){
    routeHeader('#home');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):soundWindowPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindSoundWindow(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#studio/sound-window',render,focus:focusElement,stopSpeech,stopSound:stopBell,beforeTone:()=>{stopMillEnergyMotion();pauseMillFilm();pauseLiftFilm();pauseWaterFilm();pauseWaterRingFilm();stopTones('sound-window');pauseRhythmSong();pauseSwitchFilm();pauseSoundFilm();stopSpeech();},beforeMovie:()=>{stopMillEnergyMotion();pauseMillFilm();pauseLiftFilm();pauseWaterFilm();pauseWaterRingFilm();stopTones('sound-film');pauseRhythmSong();pauseSwitchFilm();stopSoundTone('sound-film');stopSpeech();}});bindSpeech();}return;
  }
  if(hash==='#workshop/switch-table'){
    routeHeader('#workshop');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):switchTablePage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindSwitchTable(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/switch-table',render,focus:focusElement,stopSpeech,stopSound:stopBell,beforePlay:()=>{stopMillEnergyMotion();pauseMillFilm();pauseLiftFilm();pauseWaterFilm();pauseWaterRingFilm();stopSoundTone('switch-film');pauseSoundFilm();stopTones('switch-film');pauseRhythmSong();stopSpeech();}});bindSpeech();}return;
  }
  if(hash==='#science/ice'){
    routeHeader('#science');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):diffusionTrayPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindDiffusionTray(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#science/ice',save:()=>{save();return {enabled:persist,ok:storageOK,message:explorerStore.warning};},canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,render,focus:focusElement,navigate,stopSpeech,stopSound:stopBell,beforeMovie:()=>{stopMillEnergyMotion();pauseMillFilm();pauseLiftFilm();stopTones('water-film');pauseRhythmSong();pauseSwitchFilm();pauseSoundFilm();stopSoundTone('water-film');stopSpeech();}});bindSpeech();}return;
  }
  if(hash==='#post/ferry'){
    routeHeader('#post');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):ferryPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindFerry(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#post/ferry',render,focus:focusElement,stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#workshop/hinge'){
    routeHeader('#workshop');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):hingePage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindHinge(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/hinge',render,focus:focusElement,stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#workshop/copy-frame'){
    routeHeader('#workshop');
    if(!choosingExplorer&&shadowYardActive(state,explorerStore.active.id))prepareShadowYardDisplay(state,explorerStore.active.id,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/copy-frame',canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false),save:()=>{save();return {enabled:persist,ok:storageOK};}});
    else if(!choosingExplorer&&squarePensActive(state,explorerStore.active.id))prepareSquarePensDisplay(state,explorerStore.active.id,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/copy-frame',canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false),save:()=>{save();return {enabled:persist,ok:storageOK};}});
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):copyFramePage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindCopyFrame(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/copy-frame',render,focus:focusElement,stopSpeech,stopSound:stopBell,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false),save:()=>{save();return {enabled:persist,ok:storageOK};}});bindSpeech();}return;
  }
  if(hash==='#post/lost-and-found'){
    routeHeader('#post');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):lostFoundPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindLostFound(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#post/lost-and-found',save:()=>{save();return {enabled:persist,ok:storageOK,message:savingStatus()};},render,stopSpeech,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});bindSpeech();}return;
  }
  if(hash==='#workshop/design'){
    routeHeader('#workshop');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):designTablePage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindDesignTable(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/design',save:()=>{save();return {enabled:persist,ok:storageOK,message:savingStatus()};},render,stopSpeech,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});bindSpeech();}return;
  }
  if(hash==='#workshop/mending'){
    routeHeader('#workshop');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):mendingShedPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindMendingShed(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/mending',save:()=>{save();return {enabled:persist,ok:storageOK,message:savingStatus()};},render,stopSpeech,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});bindSpeech();}return;
  }
  if(hash==='#workshop/ribbon-measures'){
    routeHeader('#workshop');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):ribbonMeasurePage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindRibbonMeasures(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/ribbon-measures',render,focus:focusElement,stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#workshop/same-ground'){
    routeHeader('#workshop');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):sameGroundPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindSameGround(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/same-ground',render,focus:focusElement,stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#loft/lines'){
    resetShadow();routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):poemLinesPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindPoemLines(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#loft/lines',render,focus:focusElement,stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#loft/mirrors'){
    resetShadow();routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):mirrorPathsPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindMirrorPaths(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#loft/mirrors',render,focus:focusElement,stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#workshop/join-pieces'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):joinPiecesPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindJoinPieces(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/join-pieces',render,focus:focusElement,stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#workshop/common-cuts'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):commonCutsPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindCommonCuts(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#workshop/common-cuts',render,focus:focusElement,stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#almanac/upstream-reply'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):upstreamPage(state,explorerStore.active.id)+actThreeReturn(state,'letters');updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindUpstream(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#almanac/upstream-reply',save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,download:()=>downloadText(JSON.stringify(notesReport(state),null,2),'after-the-storm-notes.json'),stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#studio/field-strips'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):fieldStripsPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindFieldStrips(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#studio/field-strips',save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,download:()=>downloadText(JSON.stringify(notesReport(state),null,2),'after-the-storm-notes.json'),stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#desk/rods'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):rodTrayPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindRodTray(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#desk/rods',save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,stopSpeech});bindSpeech();}return;
  }
  if(hash==='#desk/gaps'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):gapLinePage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindGapLine(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#desk/gaps',save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,download:()=>downloadText(JSON.stringify(notesReport(state),null,2),'after-the-storm-notes.json'),stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#studio/mixing/bars'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):ratioBarsPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindRatioBars(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#studio/mixing/bars',save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,download:()=>downloadText(JSON.stringify(notesReport(state),null,2),'after-the-storm-notes.json'),stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#studio/mixing'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):mixingTablePage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindMixingTable(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#studio/mixing',save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,download:()=>downloadText(JSON.stringify(notesReport(state),null,2),'after-the-storm-notes.json'),stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#living/who-eats'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):feedingBoardPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindFeedingBoard(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#living/who-eats',save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,download:()=>downloadText(JSON.stringify(notesReport(state),null,2),'after-the-storm-notes.json'),stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#bac'){
    routeHeader();
    if(choosingExplorer)resetFrenchFerryView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):frenchFerryPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindFrenchFerry(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#bac',save:()=>{save();return {enabled:persist,ok:storageOK};},render,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,stopSpeech});bindSpeech();}return;
  }
  if(hash==='#mercado'){
    routeHeader();
    if(choosingExplorer)resetRiverMarketView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):riverMarketPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindRiverMarket(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#mercado',save:()=>{save();return {enabled:persist,ok:storageOK};},render,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,stopSpeech});bindSpeech();}return;
  }
  if(hash==='#post/manifest'){
    routeHeader('#post');
    if(choosingExplorer)resetManifestView();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):manifestPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindManifest(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});}return;
  }
  if(hash==='#post/register'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):twoLettersPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindTwoLetters(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#learn/math/compare-records'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):comparePage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindCompare(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#learn/math/compare-records',save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false),stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#learn/math/map-sheet'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):mapSheetPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindMapSheet(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#learn/math/map-sheet',save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false),stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#learn/math/estimates'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):estimatePage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindEstimates(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash==='#learn/math/estimates',save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false),stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#learn/math/paired'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):pairedPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindPairedPoints(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,stopSpeech,stopSound:stopBell});bindSpeech();}return;
  }
  if(hash==='#almanac/sky'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):skyNotesPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindSkyNotes(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,stopSpeech});bindSpeech();}return;
  }
  if(['#almanac/weather','#almanac/tallies'].includes(hash)){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):(hash==='#almanac/weather'?weatherPage(state,explorerStore.active.id):talliesPage(state,explorerStore.active.id));updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindWeatherTally(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,stopSpeech,stopSound:stopBell,beforeMovie:()=>{pauseMillFilm();stopMillEnergyMotion();stopLiftMotion();pauseLiftFilm();pauseWaterFilm();stopTones('water-ring-film');pauseRhythmSong();pauseSwitchFilm();pauseSoundFilm();stopSoundTone('water-ring-film');stopSpeech();}});bindSpeech();}return;
  }
  if(hash==='#studio/rhythm'){
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):rhythmPage(state,explorerStore.active.id);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindRhythm(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,player:rhythmPlayback,stopSpeech,stopTones:()=>{stopMillEnergyMotion();pauseMillFilm();pauseLiftFilm();pauseWaterFilm();pauseWaterRingFilm();stopSoundTone('rhythm-song');pauseSoundFilm();pauseSwitchFilm();stopTones('rhythm-song');}});bindSpeech();}return;
  }
  if(hash==='#science/water-shares'){
    routeHeader('#science');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):waterPage(state);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindWater(state,{save,render,focus:focusElement,canExport:priceOptions().canExport,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});bindSpeech();}return;
  }
  if(hash==='#post/descriptions'){
    routeHeader('#post');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):hatsPage(state);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindHats(state,{save,render,focus:focusElement,canExport:priceOptions().canExport,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});bindSpeech();}return;
  }
  if(hash==='#post/codes'){
    routeHeader('#post');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):codesPage(state);updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindCodes(state,{save,render,focus:focusElement,canExport:priceOptions().canExport,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});bindSpeech();}return;
  }
  if(hash==='#arrive'){
    resetStartingFlow();
    if(choosingExplorer)resetArrivalVisit();
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):arrivalPage(state,explorerStore.active.id,{blocked:!!document.querySelector('dialog.welcome-film[open]')});updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindArrival({notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,replayWelcome:()=>playFilm('welcome',{replay:true})});bindSpeech();}return;
  }
  resetArrivalVisit();
  if(hash==='#begin'){
    if(choosingExplorer)resetStartingFlow();
    routeHeader();
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):startingFlowPage(state,explorerStore.active.id);if(!choosingExplorer)offerHowto(main,location.hash);
    updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindStartingFlow({notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save,navigate,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});bindSpeech();}
    return;
  }
  resetStartingFlow();
  // Subject entry and unit visits do not normalize or advance other activities.
  if(root==='pathways'||root==='learn'){
    routeHeader();
    const options={save,render,focus:focusElement,canExport:priceOptions().canExport,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,notebook:()=>state,entryLesson:detail};
    let content;
    if(choosingExplorer)content=explorerPicker(explorerStore,explorerDraft,creatingExplorer);
    else if(root==='learn'&&slug==='math'&&detail==='timing-desk'){const ready=prepareTimingDisplay(state,{...priceOptions(),exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});content=ready.ok?timingPage(state):timingRefusal();if(ready.changed)save();}
    else if(root==='learn'&&slug==='science'&&detail==='ledger'){const ready=prepareLedgerDisplay(state,{...priceOptions(),exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});content=ready.ok?ledgerPage(state):ledgerRefusal();if(ready.changed)save();}
    else if(root==='learn'&&slug==='history'&&detail==='river-room'){const ready=prepareRiverDisplay(state,{...priceOptions(),exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});content=ready.ok?riverPage(state)+ledgerEntry():riverRefusal();if(ready.changed)save();}
    else if(root==='learn'&&slug==='computing'&&detail==='sorting')content=sorterPage(state);
    else if(root==='learn'&&slug==='math'&&detail==='equality'){const owner=explorerStore.active.id;if(sharedSideActive(state,owner)){const ready=prepareSharedDisplay(state,owner,{...options,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});if(ready.changed)save();content=equalityPage(state,owner);}else if(mixerActive(state,owner)){const ready=prepareMixerDisplay(state,owner,{...options,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});if(ready.changed)save();content=equalityPage(state,owner);}else if(curveActive(state,owner)){const ready=prepareCurveDisplay(state,owner,{...options,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});if(ready.changed)save();content=equalityPage(state,owner);}else if(fourPartsActive(state,owner)||sharedPointActive(state,owner)||inequalityActive(state,owner)||sameStepsActive(state,owner))content=equalityPage(state,owner);else{const ready=prepareEqualityDisplay(state,{...priceOptions(),exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});content=ready.ok?equalityPage(state,owner):equalityRefusal(state,owner);if(ready.changed)save();}}
    else if(root==='learn'&&slug==='math'){const ready=prepareLinearDisplay(state,{...priceOptions(),entryLesson:detail,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});content=ready.ok?linearPage(state,detail):linearRefusal();if(ready.changed)save();}
    else if(root==='learn'&&slug==='english')content=evidenceVoicePage(state,detail,explorerStore.active.id);
    else if(root==='learn'&&slug==='science'&&detail==='records'){const ready=prepareRecordDisplay(state,{...priceOptions(),exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});content=ready.ok?recordPage(state)+ledgerEntry()+riverEntry():recordRefusal();if(ready.changed)save();}
    else if(root==='learn'&&slug==='science'){const owner=explorerStore.active.id,ready=preparePushDisplay(state,owner,{...options,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});if(ready.changed)save();content=motionPage(state,detail,owner);}
    else if(root==='learn'&&slug==='french')content=frenchRoomsPage(state,detail,explorerStore.active.id)+(detail?'':frenchFerryEntry());
    else content=pathwayPage(state,slug||'math')+(slug==='science'?timingEntry()+ledgerEntry()+riverEntry()+sorterEntry()+recordEntry()+codesEntry()+waterEntry():slug==='english'?riverEntry()+hatsEntry():(!slug||slug==='math')?timingEntry()+ledgerEntry()+equalityEntry():'');
    if(!choosingExplorer&&root==='learn'&&slug==='science'&&detail==='records')content+=actTwoReturn(state,'garden');
    if(!choosingExplorer&&root==='learn'&&slug==='science'&&detail==='ledger')content+=actFourReturn(state);
    main.innerHTML=content;updateStorageNotice();
    if(choosingExplorer)bindExplorers();else{
      $('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());
      bindTiming(state,{...options,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});bindLedger(state,{...options,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});bindRiver(state,{...options,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});bindSorter(state,options);bindRecord(state,{...options,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});bindEquality(state,{...options,downloadNotes:()=>downloadText(JSON.stringify(notesReport(state),null,2),`number-garden-notes-${explorerStore.active.symbol}-${new Date().toISOString().slice(0,10)}.json`),save:()=>{save();return {enabled:persist,ok:storageOK};},exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});bindPathways(state,options);bindLinear(state,options);bindEvidenceVoice(state,{...options,save:()=>{save();return {enabled:persist,ok:storageOK};}});bindMotion(state,{...options,save:()=>{save();return {enabled:persist,ok:storageOK};},exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true,false)});bindFrenchRooms(state,options);bindSpeech();
    }
    return;
  }
  if(!choosingExplorer&&hash==='#loft'&&rehearsalActive(state,explorerStore.active.id)){
    main.innerHTML=rehearsalPage(state,explorerStore.active.id);updateStorageNotice();
    bindExplorers();bindRehearsal(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,save:()=>{save();return {enabled:persist,ok:storageOK};},render});bindSpeech();return;
  }
  if(hash==='#cafe/units'){
    if(choosingExplorer)resetUnits();
    routeHeader('#cafe');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):unitsPage(state,explorerStore.active.id,{...pavingOptions(),save});if(!choosingExplorer)offerHowto(main,location.hash);
    updateStorageNotice();if(choosingExplorer)bindExplorers();else{$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindUnits({notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save,focus:focusElement,...pavingOptions()});bindSpeech();}return;
  }
  resetUnits();
  if(hash==='#loft/shadows'){
    if(choosingExplorer)resetShadow();
    routeHeader('#loft');
    main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):shadowPage(explorerStore.active.id,state);if(!choosingExplorer)offerHowto(main,location.hash);
    updateStorageNotice();
    if(choosingExplorer)bindExplorers();else {$('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());bindShadow({explorerId:()=>explorerStore.active.id,notebookState:()=>state,focus:focusElement});bindSpeech();}
    return;
  }
  resetShadow();
  // This independent scene must reach its atomic exposure check before normalizers/binders.
  if(scaleBench){
   routeHeader('#workshop');
   main.innerHTML=choosingExplorer?explorerPicker(explorerStore,explorerDraft,creatingExplorer):scalePage(state,explorerStore.active.id,{...pavingOptions(),save});if(!choosingExplorer)offerHowto(main,location.hash);
   updateStorageNotice();bindExplorers();if(choosingExplorer)return;
   bindScale({notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save,render,focus:focusElement,...pavingOptions()});
   bindSpeech();return;
  }
  if(needsExplorerInitialization){initializeExplorerState(state);needsExplorerInitialization=false;}
  ensureGarden(state);ensureCafe(state);ensureScience(state);ensureFacts(state);ensureForage(state);ensureWorkshop(state);ensurePostOffice(state);ensurePlantings(state);
  explorerHeader();
  const navRoot=['paris','french','archive'].includes(root)?'storm':['checkin','activities','map','multiplication','practice','puzzles','summary','numbers','facts'].includes(root)?'numbers':root;
  fillGuideLink(state);
  document.querySelectorAll('.header nav a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')===`#${navRoot}`?'page':'false'));
  ensureEqualGroups(state);ensureMessages(state);ensureLetters(state);
  let html,joiningExamples=null;
  if(choosingExplorer)html=explorerPicker(explorerStore,explorerDraft,creatingExplorer);
  else if(bridgesBench)html=bridgesPage(explorerStore.active.id);
  else if(root==='desk'&&slug==='linear'){const v=preparePriceDisplay(state,priceOptions());html=v.ok?pricePage(state):priceRefusal();if(v.changed)save();}
  else if(root==='desk')html=writingEntry()+seedExchangeEntry()+'<details class="panel river-casebook"><summary>Choose another investigation</summary>'+ferryEntry()+timingEntry('desk')+ledgerEntry()+riverEntry()+sorterEntry()+recordEntry()+priceEntry()+mixingTableEntry()+ratioBarsEntry()+gapLineEntry()+rodTrayEntry()+fieldStripsEntry()+'</details>'+deskPage(state);
  else if(root==='almanac'){html=['town','celebration','flood-ledger','upstream-letter'].includes(slug)?actTwoPage(state,{part:slug,chapter:detail,blocked:keeperFilmBlocked()}):keeperPages(state,{blocked:keeperFilmBlocked()})+weatherEntry();if(!slug||['keepers','upstream-letter'].includes(slug))html+=actThreeInvitation(state,{blocked:keeperFilmBlocked()});}
  else if(root==='field')html=fieldKitPage(state,slug,explorerStore.active.id)+weatherEntry('field');
  else if(bellBench)html=bellStudioPage(state)+rhythmEntry();
  else if(labelBench)html=labelPage(state,detail,explorerStore.active.id);
  else if(archiveBench)html=travelersArchivePage(state)+actFourReturn(state,'gazette')+labelEntry();
  else if(root==='town'&&slug==='remembers'){const pairs=townDisplayedFactPairs(state,detail);if(pairs.length){exposeStoryFacts({facts:pairs});save();}html=townPage(state,detail);}
  else if(bundleBench){const view=renderBundleExchange(state);html=view.html;const live=activity?.mode.startsWith('broad-')?{question:activity.q,active}:null;const changed=noteBundleDisplay(state,view.examples,live);exposeStoryFacts({facts:view.facts});if(changed||view.facts.length)save();}
  else if(remainsBench){const v=prepareRemainsPage(state,explorerStore.active.id,candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok);html=v.html;if(v.changed)save();if(v.refused)queueMicrotask(()=>{if(location.hash==='#numbers/return/ledger')focusElement('#remains-status');});}
  else if(returnBench){const view=renderReturning(state,detail);html=view.html;const live=activity?.mode.startsWith('broad-')?{question:activity.q,active}:null;if(noteReturningDisplay(state,view.examples,live))save();}
  else if(comparisonBench){const view=renderComparison(state,detail);const options={canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,recordDisplay:(candidate,examples)=>noteComparisonDisplay(candidate,examples)};const prior=state.comparisonSupplies;if(preflightComparisonDisplay(state,view.examples,options)){html=view.html;if(state.comparisonSupplies!==prior)save();}else html=comparisonExposureNotice();}
  else if(root==='numbers'&&slug==='path')html=willowPathPage(state);
  else if(tenthsBench)html=tenthsPage(state)+unitsEntry();
  else if(pavingBench){const fits=preflightPavingDisplay(state,pavingOptions());html=fits?pavingPage(state):pavingRefusalPage();if(fits)save();}
  else if(clockWalkBench)html=clockWalkPage(state)+actThreeReturn(state,'route');
  else if(hash==='#post/sorting/order'){const ready=prepareOrderedDisplay(state,candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok);html=ready.ok?orderedPage(state)+sorterEntry():orderedRefusal();if(ready.changed)save();}
  else if(sortingBench)html=orderedEntry()+sortingPage(state);
  else if(doubleBench)html=orderedEntry()+doublePage(state,detail);
  else if(hundredthsBench)html=hundredthsPage(state)+unitsEntry();
  else if(hash==='#numbers/seeds/pairs'){const ready=preparePairDisplay(state,priceOptions());html=ready.ok?pairsPage(state):pairsRefusal();if(ready.changed)save();}
  else if(seedBench)html=seedPage(state,{owner:explorerStore.active.id,entry:pairsEntry(),allowBenches:hash==='#numbers/seeds'});
  else if(lanternBench)html=lanternPage(state);
  else if(noticeBench)html=noticePage(state);
  else if(joiningLedgerBench){const v=joiningView(state),examples=v.source?ledgerSourceExamples(v.source):[];const outcome=recordLedgerDisplay(state,examples,candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok);html=outcome.ok?joiningLedgerPage(state,explorerStore.active.id):ledgerRefusalPage();if(outcome.changed)save();if(!outcome.ok)queueMicrotask(()=>{if(location.hash==='#numbers/join/ledger')focusElement('#ledger-notice');});}
  else if(joiningBench){const view=renderJoiningOrders(state);html=view.html;joiningExamples=view.examples;exposeStoryFacts({facts:view.facts});}
  else if(fossilBench)html=fossilPage(explorerStore.active.id);
  else if(portionsBench)html=portionsPage(explorerStore.active.id);
  else if(fractionBench)html=renderFractionTrail(state).html+tenthsEntry();
  else if(recipeBench)html=measuringRecipesPage(state)+unitsEntry()+fieldKitEntry('jug');
  else if(measureBench)html=measuringDeskPage(state,explorerStore.active.id);
  else if(packingBench){const view=renderParcelPacking(state);if(view.facts.length){exposeStoryFacts({facts:view.facts});save();}html=view.html;}
  else if(batchBench){exposeStoryFacts({facts:batchDisplayedFactPairs(state)});save();html=wholeBatchesPage(state);}
  else if(rainBench){syncRainNotebookExposure(state,{view:'known',rootExposer:exposeRain});html=rainPathsPage(state)+actFourReturn(state,'orchard')+fieldKitEntry('weather')+weatherEntry('field');}
  else if(sharingBench){exposeStoryFacts({facts:sharingDisplayedFactPairs(state)});save();html=sharingCounterPage(state);}
  else if(rainNotebookBench)html=rainNotebookPage(state);
  else if(collectionBench)html=collectionPage(state)+pairedEntry();
  else if(fieldBench){syncFieldPlantExposure('notebook');save();html=fieldNotebookPage(state)+collectionEntry();}
  else if(plantBench){syncFieldPlantExposure();const ps=plantStudy(state);if(ps){setPlantDay(state,ps.day);save();}html=plantStudyPage(state)+fieldKitEntry('cress');}
  else if(instructionBench)html=renderInstructions(state,root).html;
  else if(letterBench)html=letterPage(state,root,detail)+(root==='post'?fieldKitEntry('notice')+twoLettersEntry():'');
  else if(messageBench)html=messagePage(state,root,detail,{owner:explorerStore.active.id});
  else if(groupBench){if(detail!=='choose'){noteGroupView(state,groupPlace);exposeStoryFacts({facts:equalGroupPairsShown(state,groupPlace)});save();}html=equalGroupsPage(state,groupPlace,detail);}
  else if(root==='regrow'){syncFieldPlantExposure('planting');save();html=plantingPage(state,Number(slug||0))+plantPlanPanel(state)+fieldNotebookPlanPanel(state);}
  else if(root==='wonder'){html=openNumberTaskPage(state,slug);save();}
  else if(root==='french')html=frenchLanding(state);
  else if(root==='paris')html=parisLanding(state)+travelersArchiveEntry();
  else if(root==='words')html=wordGardenPage(state)+letterpressEntry()+stainedMapEntry()+endingsShelfEntry()+pipsCopyEntry()+wordListShelfEntry()+longWordEntry()+beatBenchEntry();
  else if(root==='riddles')html=riddlesPage(state,{owner:explorerStore.active.id,child:hash==='#riddles'});
  else if(root==='facts')html=factsPage(state,slug);
  else if(root==='orchard'){
    if(rowsBench)html=rowsPage(state,explorerStore.active.id);
    else if(shuttersBench)html=shuttersPage(state,explorerStore.active.id);
    else if(pileBench)html=pilePage(state,explorerStore.active.id);
    else if(slug==='gather'){const pairs=foragePairsShown(state,detail);if(pairs.length){exposeStoryFacts({facts:pairs});save();}html=foragePage(state,detail);}
    else html=orchardPage(state,slug)+(!slug?pileEntry():'');
  }
  else if(root==='living'){if(slug==='first')html=livingPage(state)+'<aside class="living-invitation"><h2>Ready to follow another trail?</h2><p>Meet different animals and compare changing clues. Your first visit stays here.</p><a class="secondary" href="#living">Explore more Living Garden trails</a></aside>';else{const pairs=slug==='visit'?spiralPairsShown(state):[];if(pairs.length){exposeStoryFacts({facts:pairs});save();}html=spiralPage(state,slug);}const otherLiving=(!slug||slug==='food'?feedingBoardEntry():'')+plantStudyEntry()+fieldNotebookEntry()+collectionEntry()+rainNotebookEntry()+(!slug?fieldKitEntry('walk')+fossilEntry():'');html+=slug==='movement'?`<details class="body-movement-other"><summary>Other Living Garden investigations</summary>${otherLiving}</details>`:!slug?roomShelf('More Living Garden rooms',[...livingHubRooms(),livingLayersEntry(),feedingBoardEntry(),plantStudyEntry(),fieldNotebookEntry(),collectionEntry(),rainNotebookEntry(),fieldKitEntry('walk'),fossilEntry()]):otherLiving;}
  else if(root==='post')html=equalGroupEntry('bramble')+postOfficePage(state,slug)+roomShelf('More rooms at the Post Office',[...postFrontRooms(state,slug),letterEntry('post'),instructionEntry('post'),parcelPackingEntry(),bellStudioEntry(),clockWalkEntry(),bridgesEntry(),twoLettersEntry(),manifestEntry()]);
  else if(root==='workshop'&&slug==='balance'&&detail==='both'){const ready=prepareBothDisplay(state,priceOptions());html=ready.ok?bothPage(state):bothRefusal();if(ready.changed)save();}
  else if(root==='workshop')html=slug==='recut'||slug==='budget'?workshopPage(state,slug,explorerStore.active.id):workshopPage(state,slug);
  else if(root==='explore')html=learningExplore(graph,slug);
  else if(root==='science'){
    html=slug==='window'?coldWindowPage():slug==='evidence'?evidenceShelfPage(explorerStore.active.id):slug==='choose'?scienceHome(state,detail):slug==='play'&&currentScience(state)?sciencePage(state):scienceHome(state);
    // Spec 362: the Water Lab's extra rooms sit on one room shelf; Hundred Cups stays out of an active play view.
    if(!['evidence','window'].includes(slug))html+=roomShelf('More rooms at the Water Lab',[slug==='play'&&currentScience(state)?'':waterEntry(),rainPathsEntry(),measurementEntry(),lensBenchEntry()]);
  }
  else if(root==='cafe'){
    if(state.cafe.current){const o=orderFor(state.cafe);exposeStoryFacts({facts:[[o.guests,o.bites],...(state.cafe.current.stage==='stock'?currentRecipe(state.cafe).map(item=>[o.guests,item.count]):[])]});}
    save();
    const benches=portionsEntry()+sharingCounterEntry()+fractionTrailEntry()+measuringRecipesEntry()+wholeBatchesEntry()+bellStudioEntry();
    if(hash==='#cafe'){
      cafeOfferPairs=connectionPairsShown(state,'cafe');
      html=renderCafe(state,{touch:true,moreActivities:'<p class="coin-cafe-invite">Getting ready for market day? <a href="#workshop/coins">Visit the Workshop’s Coin Counter</a> for pretend sign practice. Meals and supplies stay separate.</p>'+equalGroupEntry('cafe')+benches+learningInvitations('cafe')+connectionPanel(state,'cafe')});
    }else html=equalGroupEntry('cafe')+renderCafe(state)+benches;
  }
  else if(root==='companions')html=companionPicker(state,explorerStore);
  else if(root==='storm'){
    const visit=currentVisit(state);
    if(slug==='choose'){const parts=hash.slice(1).split('/');const place=parts[3],variant=parts[4];html=storyHub(state,detail,['paris','french'].includes(detail)&&place?{destination:place,variant:variant==='auto'?'auto':Number(variant),storyId:parts[5]||null}:null);}
    else if((slug==='play'||slug==='end')&&visit){
      if(isParisReadingVisit(visit)&&parisVisitStatus(visit)!=='current')html=parisRecoveryPage(state);
      else if(visit.finished)html=storyEnding(state);
      else {const draft=storyDraft(state);noteStorySeen(state);exposeStoryFacts(isParisReadingVisit(visit)?parisNode(visit,visit.node):storyNodes[visit.node],`${visit.id}:${visit.node}`);save();html=draft.helper?.open?helpPage(state,draft):storyPage(state,draft);}
    }else html=storyHub(state);
  }
  else if(root==='numbers')html=broadHome(state,graph,gardenArt,gardenSelection)+roomShelf('More rooms in the Number Garden',[mixingTableEntry(),ratioBarsEntry(),gapLineEntry(),rodTrayEntry(),fieldStripsEntry(),pavingEntry(),bundleExchangeEntry(),returningOrdersEntry(),joiningOrdersEntry(),comparisonEntry(),tenthsEntry(),hundredthsEntry(),seedEntry(),lanternEntry(),willowPathEntry()])+'<section class="resume-strip garden-progress-link"><span>Every seed you plant is a small hello to the garden.</span><a class="secondary" href="#regrow">Visit our growing garden</a></section>'+seedOffer(state);
  else if(screen==='adventure-end')html=adventureEnd();
  else if(root==='checkin'&&areaById(slug)){
    const t=beginTrail(state,slug);save();
    if(t.complete)html=trailSummary(state,slug,graph)+seedOffer(state);
    else {openBroad(trailQuestion(state,slug),'broad-checkin');html=broadActivityPage();}
  }else if(root==='adventure'&&itemById(slug)?.lesson){openBroad(itemById(slug),'broad-activity');html=broadActivityPage();}
  else if(screen==='activity'&&activity)html=activityPage();
  else if(screen==='practice-end')html=practiceEnd();
  else if(root==='checkin')html=checkinHub(state);
  else if(root==='activities')html=activityLibrary(state,graph,areaById(slug)?slug:'all')+openTaskLibrary(slug);
  else if(root==='map')html=graph?learningMap(state,graph,slug):`${heading('The learning connections','The optional map can load while the games stay open.')}<section class="panel"><p data-map-load-status role="status">${graphLoading?'The map data is loading. All the games are open while you wait.':'The map data is unavailable right now. You can try again or keep exploring.'}</p><button type="button" class="secondary" data-map-refresh ${graphLoading?'disabled':''}>${graphLoading?'Loading map data…':'Try loading the map again'}</button><p><a href="#explore">Keep exploring</a></p></section>`;
  else if(root==='multiplication')html=checkinIntro();
  else if(root==='practice')html=practiceIntro();
  else if(root==='puzzles')html=puzzlePage();
  else if(root==='summary')html=summary();
  else if(root==='notes')html=notes();
  else if(root==='loft')html=loftPage(state)+roomShelf('More rooms in the Story Loft',[letterEntry('loft'),instructionEntry('loft'),noticeEntry(),bridgesEntry(),shadowEntry(),rehearsalEntry(state),poemLinesEntry()]);
  else if(root==='new')html=newRoomsPage();
  else html=home();
  if(!choosingExplorer&&!pileBench&&!shuttersBench&&!rowsBench&&!bridgesBench&&!groupBench&&!messageBench&&!letterBench&&!instructionBench&&!plantBench&&!fieldBench&&!collectionBench&&!rainNotebookBench&&!sharingBench&&!rainBench&&!measureBench&&!recipeBench&&!packingBench&&!sortingBench&&!doubleBench&&!pavingBench&&!clockWalkBench&&!batchBench&&!fractionBench&&!bundleBench&&!returnBench&&!remainsBench&&!joiningBench&&!joiningLedgerBench&&!comparisonBench&&!fossilBench&&!portionsBench&&!tenthsBench&&!hundredthsBench&&!seedBench&&!lanternBench&&!noticeBench&&!archiveBench&&!bellBench&&!(root==='science'&&['evidence','window'].includes(slug))){const context={loft:'loft',numbers:'numbers',science:'water',cafe:'cafe',orchard:'orchard',paris:'paris'}[root]||(root==='activities'&&['measurement','fractions'].includes(slug)?slug:null);if(context&&hash!=='#cafe'){const fold=['#numbers','#science','#loft','#orchard'].includes(hash);if(fold)html+='<details class="place-onward"><summary>Explore somewhere else</summary>';html+=learningInvitations(context);if(fold)html+='</details>';}}
  if(!choosingExplorer&&!pileBench&&!shuttersBench&&!rowsBench&&!bridgesBench&&!groupBench&&!messageBench&&!letterBench&&!instructionBench&&!plantBench&&!fieldBench&&!collectionBench&&!rainNotebookBench&&!sharingBench&&!rainBench&&!measureBench&&!recipeBench&&!packingBench&&!sortingBench&&!doubleBench&&!pavingBench&&!clockWalkBench&&!batchBench&&!fractionBench&&!bundleBench&&!returnBench&&!remainsBench&&!joiningBench&&!joiningLedgerBench&&!comparisonBench&&!fossilBench&&!portionsBench&&!tenthsBench&&!hundredthsBench&&!seedBench&&!lanternBench&&!noticeBench&&!archiveBench&&hash!=='#cafe'&&['living','cafe','post'].includes(root)){const target=root==='post'?'bramble':root,pairs=connectionPairsShown(state,target);if(pairs.length){exposeStoryFacts({facts:pairs});save();}html+=connectionPanel(state,target);}

  if(!choosingExplorer){const townChapter=root==='workshop'&&slug==='coins'?'market':root==='cafe'&&slug==='batches'?'birthday':root==='loft'&&!slug?'show':null;if(townChapter)html+=actTwoReturn(state,townChapter);}
  if(!choosingExplorer&&root==='cafe'&&!slug)html+=keeperInvitation(state,{blocked:keeperFilmBlocked()});
  main.innerHTML=(state.broad?.draftNotice?'<section class="storage-warning" role="status"><p>Some paused questions could not be resumed. Their earlier work is kept in <a href="#notes">Grown-up notes</a>; it is not scored against the current question.</p><button class="secondary" id="dismiss-draft-notice">Keep exploring</button></section>':'')+html;if(!choosingExplorer&&hash!=='#cafe'&&!main.querySelector('[data-cl-root],[data-stw-root],[data-magpie-root]'))offerHowto(main,location.hash);
  bindEgyptPhotoFallback(main);
  if(joiningExamples!==null){const shown=noteJoiningExamples(state,joiningExamples);const live=activity?.mode.startsWith('broad-')?{question:activity.q,active}:null;if(noteBundleDisplay(state,[],live)||shown)save();}
  updateStorageNotice();bind();
  if(cafeOfferPairs!==null&&!choosingExplorer)bindCafeOfferExposure(cafeOfferPairs);
  if(!choosingExplorer&&['home','almanac'].includes(root)&&!filmSeen('welcome')){const openingOwner=explorerStore.active.id;queueMicrotask(()=>{if(!choosingExplorer&&explorerStore.active.id===openingOwner&&(['#home',''].includes(location.hash)||location.hash==='#almanac'||location.hash.startsWith('#almanac/')))requestAutomaticFilm('welcome');});}
  const film=endingFilm();if(film)queueMicrotask(()=>{if(endingFilm()===film)requestAutomaticFilm(film);});
}
// Offers inside a closed drawer have not yet been seen. Capture only the displayed panel.
function bindCafeOfferExposure(pairs){
 const drawer=main.querySelector('#cafe-more-activities'),root=main.querySelector('[data-cafe-touch]');
 if(!drawer||!root)return;
 const notebook=state,owner=explorerStore.active.id,order=state.cafe?.current,index=order?.orderIndex,stage=order?.stage;
 let recorded=false;
 const record=()=>{
  if(recorded||!drawer.open||!drawer.isConnected||!root.isConnected||location.hash!=='#cafe'||choosingExplorer||state!==notebook||explorerStore.active.id!==owner||state.cafe?.current!==order||order?.orderIndex!==index||order?.stage!==stage)return;
  recorded=true;
  if(pairs.length){exposeStoryFacts({facts:pairs});save();}
 };
 drawer.addEventListener('toggle',record);record();
}
function focusActivity(){const title=$('.activity h2');if(title){title.tabIndex=-1;title.focus();}}
function explorerHeader(){let chip=document.querySelector('#explorer-header');if(!chip){chip=document.createElement('div');chip.id='explorer-header';document.querySelector('.header').append(chip);}chip.innerHTML=explorerChip(explorerStore);}
// Every early-return route shares this header: explorer chip, guide link and nav highlight (spec 279 step 1).
function fillGuideLink(book){
 const link=$('#companion-link');link.innerHTML=companionLink(book);
 const guide=guides.find(g=>g.id===book.garden?.guide)||guides[0];link.setAttribute('aria-label',`With ${guide.name}; change guide`);
}
function routeHeader(nav){explorerHeader();const guide=guides.find(g=>g.id===state.garden?.guide)||guides[0];fillGuideLink({garden:{guide:guide.id}});document.querySelectorAll('.header nav a').forEach(a=>a.setAttribute('aria-current',nav&&a.getAttribute('href')===nav?'page':'false'));}
function focusElement(selector){const element=$(selector);if(element){if(!element.matches('a[href],button,input,select,textarea,summary,[tabindex]'))element.tabIndex=-1;element.focus();}}
function focusExploreStart(){if(!choosingExplorer&&location.hash.split('/')[0]==='#atlas')return true;if(!choosingExplorer&&location.hash==='#library/beat'){focusElement(document.querySelector('#bb-task')?'#bb-task':'[data-beat-bench-root] h1');return true;}if(!choosingExplorer&&location.hash==='#library/long-words'){focusElement('#lww-task');return true;}if(!choosingExplorer&&location.hash==='#library/word-list'){focusElement(document.querySelector('#wls-task')?'#wls-task':'[data-word-list-shelf-root] h1');return true;}if(!choosingExplorer&&location.hash==='#library/copy'){focusElement('#pc-task');return true;}if(!choosingExplorer&&location.hash==='#library/endings'){focusElement('#es-task');return true;}if(!choosingExplorer&&location.hash==='#library/spellings'){focusElement('#sm-task');return true;}if(!choosingExplorer&&actFourRoute(location.hash)){focusElement('#act-four-heading');return true;}if(!choosingExplorer&&actThreeRoute(location.hash)){focusElement('#act-three-heading');return true;}if(!choosingExplorer&&location.hash==='#desk/writing'){focusElement('#writing-task-title');return true;}if(!choosingExplorer&&location.hash==='#desk/exchange'){focusElement(document.querySelector('#seed-task')?'#seed-task':'#seed-title');return true;}if(!choosingExplorer&&location.hash==='#arrive'){focusElement('#arrival-title');return true;}if(!choosingExplorer&&location.hash==='#begin'){focusElement('#starting-title');return true;}if(!choosingExplorer&&location.hash==='#cafe/units'){focusElement(document.querySelector('[data-units-root]')?'#units-title':'#units-status');return true;}if(!choosingExplorer&&location.hash==='#loft/shadows'){focusElement('#shadow-title');return true;}if(!choosingExplorer&&(location.hash||'').slice(1).split('/')[0]==='explore'){focusElement('#explore-title');return true;}return false;}
function rerenderActivity(){const input=$('#answer');if(input)active.input=input.value;syncDraft();render();}
function openTaskLibrary(selected){return `<section class="panel broad-open-invites"><h2>Questions with room for your ideas</h2><p>Wonder, estimate, invent, and explain together. These invitations have no scored answer.</p><div class="open-task-links">${openTasks().filter(t=>!areaById(selected)||t.area===selected).map(t=>`<a class="secondary" href="#wonder/${t.id}">${esc(t.title)}</a>`).join('')}</div></section>`;}
function notesReport(notebook){return {title:'After the Storm: observations',exportedAt:new Date().toISOString(),note:'A small informal sample, not a grade or mastery assessment.',explorer:{avatar:explorerStore.active.avatar,color:explorerStore.active.color,symbol:explorerStore.active.symbol},recommendation:recommendations(notebook),...notebook};}
function downloadText(text,name){const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function showKeptCopyResult(message){
 const panel=$('.explorer-notes');if(!panel)return;
 const copies=panel.querySelector('details');if(copies)copies.open=true;
 const result=document.createElement('p');result.setAttribute('role','status');result.dataset.copyResult='';result.textContent=message;if(copies)copies.before(result);else panel.append(result);
 const target=copies?.querySelector('summary')||panel.querySelector('h2');if(target){if(!target.matches('summary'))target.tabIndex=-1;target.focus();}
}
function confirmGardenAction(title,explanation,action,{confirmLabel='Remove it',cancelLabel='Keep it',onClose=()=>{}}={}){const d=document.createElement('dialog');d.setAttribute('aria-label',title);d.innerHTML=`<div class="dialog-content"><h2 tabindex="-1" autofocus>${esc(title)}</h2><p>${esc(explanation)}</p><div class="dialog-actions"><button class="secondary" data-confirm-cancel>${esc(cancelLabel)}</button><button class="primary danger" data-confirm-do>${esc(confirmLabel)}</button></div></div>`;document.body.append(d);d.showModal();d.querySelector('[data-confirm-cancel]').onclick=()=>d.close();d.querySelector('[data-confirm-do]').onclick=()=>{stopBell('confirmed-action');action();d.close();render();};d.addEventListener('close',()=>{d.remove();onClose();});}
function cancelProgressImport(resetStory=true){if(resetStory){resetGrownupAtlas();resetMessageView();resetDesignTableView();resetLostFoundView();resetBeatBenchView();resetActThreeView();resetActFourView();resetStainedMapView();resetEndingsShelfView();resetMendingShedView();resetPipsCopyView();resetWordListShelfView();resetLongWordView();}resetMarketSignsView();resetMillEnergy();resetQuestionBench();resetActSixView();resetCellStudio();if(resetStory||!/^#learn\/english(?:\/|$)/.test(location.hash))resetEvidenceVoiceModes();resetLivingLayers();resetLensBench();resetLiftYard();resetSoundWindow();resetSwitchTable();resetWaterPhase();resetDiffusionTray();resetFerryVisit();resetHingeVisit();resetMapReading();resetCopyFrame();resetRibbonMeasures();resetSameGround();importRead++;progressImport={candidate:null,message:'',reading:false};}
function useExplorer(next,destination='#home'){
 if(!next){updateStorageNotice();return;}resetMillEnergy();resetQuestionBench();resetActSixView();resetCellStudio();resetEvidenceVoiceModes();resetLivingLayers();resetLensBench();resetLiftYard();resetSoundWindow();resetSwitchTable();resetWaterPhase();resetDiffusionTray();resetFerryVisit();resetHingeVisit();resetMapReading();resetCopyFrame();resetRibbonMeasures();resetSameGround();resetCommonCuts();resetJoinPieces();resetMirrorPaths();resetPoemLines();resetUpstreamView();resetFieldStripsView();resetGapLineView();resetRodTrayView();resetRatioBarsView();resetMixingTableView();resetFeedingBoardView();resetCafeTouchView();resetTwoLettersVisit();resetPairedVisit();resetEstimateVisit();resetMapSheetVisit();resetCompareVisit();resetWeatherTallyVisit();resetRhythmVisit();resetStartingFlow();resetArrivalVisit();resetUnits();stopBell('explorer-or-import');cancelProgressImport();resetWillowVoice();resetEvidenceShelf();resetSeedTurn();resetRecutSession();resetGatheringBudget();resetPortionsSession();resetFossilSession();resetScaleSession();state=next;needsExplorerInitialization=['#atlas','#journeys'].includes(destination.split('/')[0])||['#post/lost-and-found','#bac','#mercado','#almanac/sky','#library/beat','#library/long-words','#library/word-list','#library/copy','#library/endings','#library/spellings','#desk/writing','#desk/exchange','#words/endings','#words/props','#words/letterpress','#words/signs','#mill/energy','#workshop/fair','#workshop/lift','#studio/sound-window','#workshop/switch-table','#science/ice','#science/lens','#living/layers','#post/ferry','#workshop/hinge','#workshop/old-map','#workshop/copy-frame','#workshop/ribbon-measures','#workshop/design','#workshop/mending','#workshop/same-ground','#workshop/common-cuts','#workshop/join-pieces','#loft/mirrors','#loft/lines','#almanac/upstream-reply','#studio/field-strips','#desk/gaps','#desk/rods','#studio/mixing/bars','#studio/mixing','#post/codes','#post/descriptions','#post/register','#post/manifest','#living/who-eats','#science/water-shares','#studio/rhythm','#almanac/weather','#almanac/tallies'].includes(destination)||['#cafe/units','#begin','#arrive'].includes(destination)||['pathways','learn','journeys'].includes(destination.slice(1).split('/')[0])||!!actThreeRoute(destination)||!!actFourRoute(destination)||!!actFiveRoute(destination)||!!actSixRoute(destination);if(!needsExplorerInitialization)initializeExplorerState(state);setSpeechPreferences(state.garden?.speech);
 activity=null;active=null;practiceSession=null;screen='';lastAdventure=null;routeChoice='auto';puzzleLevel=null;gardenSelection={selected:[],group:''};choosingExplorer=false;creatingExplorer=false;persist=explorerStore.persist;save();navigate(destination);
 if(destination.split('/')[0]!=='#atlas'&&destination!=='#notes'&&destination!=='#begin'&&destination!=='#arrive'&&destination!=='#cafe/units'&&!['#post/lost-and-found','#bac','#mercado','#almanac/sky','#library/beat','#library/long-words','#library/word-list','#library/copy','#library/endings','#library/spellings','#desk/writing','#desk/exchange','#words/endings','#words/props','#words/letterpress','#words/signs','#mill/energy','#workshop/fair','#workshop/lift','#studio/sound-window','#workshop/switch-table','#science/ice','#science/lens','#living/layers','#post/ferry','#workshop/hinge','#workshop/old-map','#workshop/copy-frame','#workshop/ribbon-measures','#workshop/design','#workshop/mending','#workshop/same-ground','#workshop/common-cuts','#workshop/join-pieces','#loft/mirrors','#loft/lines','#almanac/upstream-reply','#studio/field-strips','#desk/gaps','#desk/rods','#studio/mixing/bars','#studio/mixing','#post/codes','#post/descriptions','#post/register','#post/manifest','#living/who-eats','#science/water-shares','#studio/rhythm','#almanac/weather','#almanac/tallies'].includes(destination)&&!['pathways','learn','journeys'].includes(destination.slice(1).split('/')[0])&&!actThreeRoute(destination)&&!actFourRoute(destination)&&!actFiveRoute(destination)&&!actSixRoute(destination))requestAutomaticFilm('welcome');
}
function freshExplorerChoice(){for(const avatar of ['sky','fern','reed'])for(const color of EXPLORER_COLORS)for(const symbol of EXPLORER_SYMBOLS)if(!explorerStore.explorers.some(p=>p.avatar===avatar&&p.color===color&&p.symbol===symbol))return {avatar,color,symbol};return explorerDraft;}
function chooseExplorer(create=false){resetStartingFlow();resetArrivalVisit();cancelProgressImport();if(create)explorerDraft=freshExplorerChoice();if(activity)syncDraft();choosingExplorer=true;creatingExplorer=create;stopSpeech();render();main.focus();window.scrollTo(0,0);}
function bindProgressTransfer(){
 if(explorerStore.importUncertain)document.querySelectorAll('#remember,#reset,#clear-all-explorers,[data-remove-copy]').forEach(el=>el.disabled=true);
 $('#progress-file')?.addEventListener('change',async e=>{resetMillEnergy();resetQuestionBench();resetActSixView();resetCellStudio();resetEvidenceVoiceModes();resetLivingLayers();resetLensBench();resetLiftYard();resetSoundWindow();resetSwitchTable();resetWaterPhase();resetDiffusionTray();resetFerryVisit();resetHingeVisit();resetMapReading();resetCopyFrame();resetRibbonMeasures();resetSameGround();
  const file=e.target.files?.[0];if(!file)return;stopBell('import');
  const token=++importRead,explorer=explorerStore.active.id;
  progressImport={candidate:null,message:'',reading:true};render();
  let candidate;
  try{candidate=file.size>MAX_IMPORT_BYTES?{ok:false,message:'Choose a notes JSON file up to 5 MB. The original file is unchanged.'}:prepareProgressImport(await file.text());}
  catch{candidate={ok:false,message:'This file could not be read. Choose the downloaded JSON notes file again.'};}
  if(token!==importRead||location.hash!=='#notes'||choosingExplorer||explorer!==explorerStore.active.id)return;
  progressImport={candidate:candidate.ok?candidate:null,message:candidate.ok?'File checked. Nothing has been imported yet.':candidate.message,reading:false};render();focusElement(candidate.ok?'#progress-import-preview':'#progress-import-status');
 });
 $('#progress-import-cancel')?.addEventListener('click',()=>{cancelProgressImport();progressImport.message='Import canceled. Existing progress is unchanged.';render();focusElement('#progress-file');});
 $('#progress-import-confirm')?.addEventListener('click',()=>{
  const result=explorerStore.importState(progressImport.candidate);
  if(!result.ok){progressImport.message=result.message;render();focusElement('#progress-import-status');return;}
  useExplorer(result.state,'#notes');progressImport.message=result.temporary?'Notebook brought into a separate explorer for this session. Saving is off; keep your file.':'Notebook brought into a separate explorer. Existing explorers are still available using Switch explorer.';render();focusElement('#progress-import-status');
 });
}
function bindExplorers(){
 bindProgressTransfer();
 $('#explorer-switch')?.addEventListener('click',()=>chooseExplorer());
 $('#notes-switch-explorer')?.addEventListener('click',()=>chooseExplorer());$('#notes-add-explorer')?.addEventListener('click',()=>chooseExplorer(true));
 $('#explorer-new')?.addEventListener('click',()=>{explorerDraft=freshExplorerChoice();creatingExplorer=true;render();});
 $('#explorer-back')?.addEventListener('click',()=>{creatingExplorer=false;render();});
 $('#explorer-cancel')?.addEventListener('click',e=>{e.preventDefault();choosingExplorer=false;creatingExplorer=false;noteInstructionArrival();render();});
 const explorerDestination=()=>location.hash.split('/')[0]==='#atlas'?location.hash:['#post/messages/own','#post/messages/carry'].includes(location.hash)||actThreeRoute(location.hash)||actFourRoute(location.hash)||actFiveRoute(location.hash)||actSixRoute(location.hash)?location.hash:['#post/lost-and-found','#bac','#mercado','#almanac/sky','#library/beat','#library/long-words','#library/word-list','#library/copy','#library/endings','#library/spellings','#desk/writing','#desk/exchange','#words/endings','#words/props','#words/letterpress','#words/signs','#mill/energy','#workshop/fair','#workshop/lift','#studio/sound-window','#workshop/switch-table','#science/ice','#science/lens','#living/layers','#post/ferry','#workshop/hinge','#workshop/old-map','#workshop/copy-frame','#workshop/ribbon-measures','#workshop/design','#workshop/mending','#workshop/same-ground','#workshop/common-cuts','#workshop/join-pieces','#loft/mirrors','#loft/lines','#almanac/upstream-reply','#studio/field-strips','#desk/gaps','#desk/rods','#studio/mixing/bars','#studio/mixing','#post/codes','#post/descriptions','#post/register','#post/manifest','#living/who-eats','#science/water-shares','#arrive','#studio/rhythm','#almanac/weather','#almanac/tallies'].includes(location.hash)?location.hash:['pathways','learn','journeys'].includes(location.hash.slice(1).split('/')[0])?location.hash:'#home';
 document.querySelectorAll('[data-select-explorer]').forEach(b=>b.onclick=()=>useExplorer(explorerStore.select(b.dataset.selectExplorer,state),explorerDestination()));
 for(const field of ['avatar','color','symbol'])document.querySelectorAll(`[data-explorer-${field}]`).forEach(b=>b.onclick=()=>{explorerDraft[field]=b.dataset[`explorer${field[0].toUpperCase()+field.slice(1)}`];render();$(`[data-explorer-${field}="${explorerDraft[field]}"]`)?.focus();});
 $('#explorer-create')?.addEventListener('click',()=>useExplorer(explorerStore.add(explorerDraft,state),explorerDestination()));
 document.querySelectorAll('[data-download-copy]').forEach(b=>b.onclick=()=>{if(!b.isConnected)return;const copy=explorerStore.keptCopies().find(c=>c.key===b.dataset.downloadCopy);if(copy)downloadText(copy.raw,`number-garden-notes-kept-${new Date().toISOString().slice(0,10)}.json`);else{render();showKeptCopyResult('That saved copy is no longer available on this device.');}});
 document.querySelectorAll('[data-remove-copy]').forEach(b=>b.onclick=()=>{
  if(!b.isConnected)return;const copy=explorerStore.keptCopies().find(c=>c.key===b.dataset.removeCopy);if(!copy){render();showKeptCopyResult('That saved copy is no longer available on this device.');return;}
  const label=b.closest('.kept-copy')?.querySelector('span')?.textContent||copy.label;let removed=null;
  confirmGardenAction('Remove this kept copy?',`${label}. Download it first if you want to keep it. Other explorer records remain.`,()=>{removed=explorerStore.removeCopy(copy.key);},{confirmLabel:'Remove this copy',cancelLabel:'Keep this copy',onClose:()=>{if(removed!==null)showKeptCopyResult(removed?`${label} was removed.`:`${label} could not be removed. Check the saving notice; download the copy if it is still listed.`);}});
 });
 $('#clear-all-explorers')?.addEventListener('click',()=>confirmGardenAction('Clear every explorer?','This removes every saved explorer, earlier shared save, backup and kept copy from this device. Switch to each explorer and choose Download our notes first. Also use Download the kept copy for each original or backup you want from Saved copies on this device. Downloaded files are unaffected.',()=>useExplorer(explorerStore.clearAll()),{confirmLabel:'Clear every explorer',cancelLabel:'Keep every explorer'}));
}
function bindBroadExtras(){
 document.querySelectorAll('[data-garden-flower]').forEach(b=>b.onclick=()=>{const n=Number(b.dataset.gardenFlower);gardenSelection.selected=gardenSelection.selected.includes(n)?gardenSelection.selected.filter(x=>x!==n):[...gardenSelection.selected,n];render();$(`[data-garden-flower="${n}"]`)?.focus();});
 document.querySelectorAll('[data-garden-group]').forEach(b=>b.onclick=()=>{gardenSelection.group=b.dataset.gardenGroup==='clear'?'':b.dataset.gardenGroup;if(b.dataset.gardenGroup==='clear')gardenSelection.selected=[];render();$(`[data-garden-group="${b.dataset.gardenGroup}"]`)?.focus();});
 if(!activity?.mode.startsWith('broad-'))return;
 const q=activity.q,helper=active.helper;
 $('#broad-example')?.addEventListener('toggle',e=>{const open=e.target.open;if(active.exampleOpen===open)return;active.exampleOpen=open;syncDraft();});
 $('#broad-first-step')?.addEventListener('click',()=>{active.stepsSeen=true;markExposure();rerenderActivity();focusElement('.support-step');});
 $('#broad-smaller-example')?.addEventListener('click',()=>{const input=$('#answer');if(input)active.input=input.value;const h=openBroadHelp(q,active);exposeStoryFacts({facts:h.facts||[]});earnPlanting(state,'help:helper',null,'helper');markExposure();syncDraft();render();focusElement('#broad-help-title');});
 $('#broad-help-answer')?.addEventListener('input',e=>{helper.input=e.target.value;helper.error='';syncDraft();});
 document.querySelectorAll('[data-broad-help-choice]').forEach(b=>b.onclick=()=>{helper.choice=Number(b.dataset.broadHelpChoice);syncDraft();render();$(`[data-broad-help-choice="${helper.choice}"]`)?.focus();});
 document.querySelectorAll('[data-broad-help-action]').forEach(b=>b.onclick=()=>{broadHelpModelAction(q,active,b.dataset.broadHelpAction);syncDraft();render();focusElement('.helper-model');});
 $('#broad-help-answer-form')?.addEventListener('submit',e=>{e.preventDefault();const h=broadHelper(q),value=h.kind==='choice'?helper.choice:numericAnswer($('#broad-help-answer').value);if(value===null){helper.error='Try a whole number or return to your waiting question.';}else submitBroadHelp(q,active,value);syncDraft();render();focusElement('#broad-help-title');});
 $('#broad-help-explain')?.addEventListener('click',()=>{helper.revealed=true;syncDraft();render();focusElement('.solution');});
 $('#broad-help-return')?.addEventListener('click',()=>{helper.open=false;syncDraft();render();focusElement('#answer, [data-choice]');});
}
function priceOptions(){return {canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true)};}
function pavingOptions(){return {canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,exposeFacts:(pairs,target)=>exposeStoryFacts({facts:pairs},null,target,true)};}
function keeperFilmBlocked(){if(actThreeRoute(location.hash)||actFourRoute(location.hash)||actFiveRoute(location.hash)||actSixRoute(location.hash))return !!document.querySelector('dialog.welcome-film[open]');const [place,part]=(location.hash||'#home').slice(1).split('/');return !!document.querySelector('dialog.welcome-film[open]')||(['home','almanac'].includes(place)&&!arrivalSkipsWelcome(state)&&state.garden?.welcomeFilmSeen!==true)||(place==='cafe'&&!part&&state.cafe?.supper?.round===1&&cafeSupper(state.cafe).complete&&state.garden?.filmsSeen?.cafe!==true);}
function actFourContext(){return {notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,save:()=>{save();return {enabled:persist,ok:storageOK,message:savingStatus()};},render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok};}
function bind(){
 bindActFour(state,actFourContext());bindActFive(state,actFourContext());bindActSix(state,actFourContext());
 bindHomeEntry(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});
 $('[data-map-refresh]')?.addEventListener('click',()=>{if(graph){render();main.focus();}else void loadCurriculumMap();});
 bindActTwo(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});
 bindKeeperStory(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});
 bindOrdered(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,downloadNotes:()=>downloadText(JSON.stringify(notesReport(state),null,2),`number-garden-notes-${explorerStore.active.symbol}-${new Date().toISOString().slice(0,10)}.json`),explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});
 bindPairs(state,{save,render,focus:focusElement,...priceOptions(),explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});
 bindBoth(state,{save,render,focus:focusElement,...priceOptions(),explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});
 bindPrice(state,{save,render,focus:focusElement,canExport:priceOptions().canExport,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});
 bindDesk(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});
 bindRows(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});
 bindShutters(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});
 bindPile(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});
 bindPaving(state,{save,render,focus:focusElement,...pavingOptions()});
 bindNotice(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});
 bindLabel(state,{save,render,navigate,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,explorerId:()=>explorerStore.active.id});
 bindClockWalk(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});
 bindSeed(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer&&location.hash.startsWith('#numbers/seeds')&&location.hash!=='#numbers/seeds/pairs',stopSpeech,stopSound:stopBell,save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,downloadNotes:()=>downloadText(JSON.stringify(notesReport(state),null,2),`number-garden-notes-${explorerStore.active.symbol}-${new Date().toISOString().slice(0,10)}.json`)});
 bindLantern(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});
 bindCollection(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});
 bindHundredths(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,exposeFacts:(pairs,target=state)=>exposeStoryFacts({facts:pairs},null,target,true)});
 bindTenths(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});
 bindSorting(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});
 bindDoubleCheck(state,{save,render,navigate,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer});
 bindCafeStart(state,{save,render,focus:focusElement});
 bindStylePanel(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});
 bindWillowPath(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});
 bindBellStudio(state,{save,render,navigate,focus:focusElement,player:bellPlayback,stopSpeech});
 bindFieldKit(state,{save,render,navigate,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,explorerId:()=>explorerStore.active.id});
 bindMeasuringDesk(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,explorerId:()=>explorerStore.active.id});
 bindTravelersArchive(state,{save,render,navigate,focus:focusElement});
 document.querySelector('[data-ta-notes]')?.addEventListener('toggle',e=>{if(e.currentTarget.open){const a=travelersArchive(state);if(a){const ids=[...new Set([...a.checks.flatMap(c=>c.sourceIds),...(a.kept?['photo','chronology']:[])])];if(ids.length){noteArchiveSources(state,ids);save();}}}});
 bindInstructions(state,(location.hash||'').startsWith('#loft')?'loft':'post',{save,render,navigate,focus:focusElement});
 bindBundleExchange(state,{save,render,navigate,focus:focusElement});
 bindReturning(state,{save,render,navigate,focus:focusElement,noteDisplay:examples=>{if(noteReturningDisplay(state,examples))save();},canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});
 const remainsOwner=explorerStore.active.id;
 bindRemains(state,{explorerId:remainsOwner,isActive:()=>!choosingExplorer&&location.hash==='#numbers/return/ledger'&&explorerStore.active.id===remainsOwner,save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});
 bindJoiningOrders(state,{save,render,navigate,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,focus:focusElement});
 const ledgerOwner=explorerStore.active.id;
 bindJoiningLedger(state,{explorerId:ledgerOwner,isActive:()=>!choosingExplorer&&location.hash==='#numbers/join/ledger'&&explorerStore.active.id===ledgerOwner,save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});
 bindComparison(state,{save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,recordDisplay:(candidate,examples)=>noteComparisonDisplay(candidate,examples)});
 bindFractionTrail(state,{save,render,navigate,focus:focusElement});
 bindMeasuringRecipes(state,{save,render,navigate,focus:focusElement});
 bindParcelPacking(state,{save,render,navigate,focus:focusElement});
 bindWholeBatches(state,{save,render,navigate,focus:focusElement});
 bindTown(state,{save,render,navigate,focus:focusElement});
 bindRainPaths(state,{save,render,navigate,focus:focusElement,expose:exposeRain});
 bindRainNotebookInvitations(state,{save,navigate,focus:focusElement});
 bindRainNotebook(state,{save,render,navigate,focus:focusElement,expose:exposure=>{noteRainNotebookExposure(state,exposure);exposeRain(exposure);}});
 document.querySelector('[data-rp-notes]')?.addEventListener('toggle',e=>{if(e.currentTarget.open){const exposure=rainDisplayExposure(state,{view:'notes'});noteRainDisplayExposure(state,exposure);exposeStoryFacts({facts:exposure.facts});save();}});
 bindSharingCounter(state,{save,render,navigate,focus:focusElement});
 document.querySelector('[data-sc-notes]')?.addEventListener('toggle',e=>{if(e.currentTarget.open){exposeStoryFacts({facts:sharingDisplayedFactPairs(state,'notes')});save();}});
 document.querySelector('.town-notes')?.addEventListener('toggle',e=>{if(e.currentTarget.open){const pairs=townDisplayedFactPairs(state,null,'notes');if(pairs.length){exposeStoryFacts({facts:pairs});save();}}});
 bindFieldNotebook(state,{save,render,navigate,focus:focusElement});
 document.querySelector('[data-fn-notes]')?.addEventListener('toggle',e=>{if(e.currentTarget.open){syncFieldPlantExposure('notes');syncRainNotebookExposure(state,{view:'notes',rootExposer:exposeRain});save();}});
 document.querySelector('[data-rn-notes]')?.addEventListener('toggle',e=>{if(e.currentTarget.open)syncRainNotebookExposure(state,{view:'notes',rootExposer:exposeRain});});
 document.querySelector('[data-ps-notes]')?.addEventListener('toggle',e=>{if(e.currentTarget.open){const ps=plantStudy(state);if(!ps||Object.hasOwn(ps,'recovered'))notePlantExposureUnknown(state);if(ps?.plan)notePlantExposure(state,ps.plan.observation.day);save();}});
 bindPlantStudy(state,{save,render,navigate,focus:focusElement});
 const [egRoot,egSlug]=(location.hash||'#home').slice(1).split('/');
 if(egSlug==='letters'&&['post','loft'].includes(egRoot))bindLetterTrail(state,egRoot,{save,render,navigate,focus:focusElement});
 if(egSlug==='messages'&&['post','loft'].includes(egRoot))bindMessages(state,egRoot,{save,render,navigate,focus:focusElement,...(egRoot==='post'?{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,stopSpeech,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok}:{})});
 if(egSlug==='groups'&&['cafe','post'].includes(egRoot))bindEqualGroups(state,egRoot==='cafe'?'cafe':'bramble',{save,render,navigate,focus:focusElement});
 document.querySelectorAll('[data-film-replay]').forEach(button=>button.addEventListener('click',ownHomeAction(button,()=>playFilm(button.dataset.filmReplay,{replay:true}),{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer})));
 $('#dismiss-draft-notice')?.addEventListener('click',()=>{state.broad.draftNotice=false;save();render();main.focus();});
 bindExplorers();bindBroadExtras();bindPlantings(state,{save,render,navigate,focus:focusElement});
 bindStory();
 bindFacts(state,{save,render,focus:focusElement,exposeFacts:pairs=>exposeStoryFacts({facts:pairs})});
 bindOrchard(state,{save,render,focus:focusElement});
 bindForage(state,{save,render,focus:focusElement,exposeFacts:pairs=>exposeStoryFacts({facts:pairs})});
 bindWordGarden(state,{save,render,focus:focusElement});
 bindRiddles(state,{notebook:()=>state,isActive:()=>!choosingExplorer,stopSpeech,stopSound:stopBell,save,render,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,explorerId:()=>explorerStore.active.id});
 bindLoft(state,{save,render,focus:focusElement});
 bindRehearsalEntry(state,{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer,render});
 bindWorkshop(state,{save,render,navigate,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok,explorerId:()=>explorerStore.active.id});
 bindPortions({render,focus:focusElement,explorerId:()=>explorerStore.active.id});
 bindFossil({render,focus:focusElement,explorerId:()=>explorerStore.active.id});
 bindBridges({explorerId:()=>explorerStore.active.id,focus:focusElement});
 const connectionNotebook=state,connectionOwner=explorerStore.active.id,connectionHash=location.hash,connectionOrder=state.cafe?.current;
 bindSpeech();bindConnections(state,{save,render,navigate,focus:focusElement,isCurrent:()=>!choosingExplorer&&state===connectionNotebook&&explorerStore.active.id===connectionOwner&&location.hash===connectionHash&&(connectionHash!=='#cafe'||state.cafe?.current===connectionOrder)});
 bindScience(state,{save,render,focus:focusElement});
 bindColdWindow({explorerId:()=>explorerStore.active.id});
 bindEvidenceShelf({render,focus:focusElement,explorerId:()=>explorerStore.active.id});
 bindLiving(state,{save,render,focus:focusElement});
 bindSpiral(state,{save,render,navigate,focus:focusElement,startVisit:startAdaptiveSpiral});bindAdaptive(state,{save,render,navigate,focus:focusElement,canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});
 bindPostOffice(state,{save,render,navigate,focus:focusElement});
 const keeperOwner=explorerStore.active.id,keeperNotebook=state,keeperCafeRoot=document.querySelector('[data-cafe-view]');
 bindCafe(state,{save,render,getState:()=>state,getActivity:()=>choosingExplorer?'':location.hash,isCurrent:()=>!choosingExplorer&&state===keeperNotebook&&explorerStore.active.id===keeperOwner,exposeFacts:pairs=>exposeStoryFacts({facts:pairs}),focus:focusElement,onServed:()=>{if(keeperCafeRoot?.isConnected&&document.querySelector('[data-cafe-view]')===keeperCafeRoot&&(location.hash||'').split('/')[0]==='#cafe'&&!choosingExplorer&&state===keeperNotebook&&explorerStore.active.id===keeperOwner)captureFirstSupper(state,{canExport:candidate=>prepareProgressImport(JSON.stringify(notesReport(candidate),null,2)).ok});}});
 document.querySelectorAll('[data-trail]').forEach(b=>b.onclick=()=>navigate(`#checkin/${b.dataset.trail}`));
 document.querySelectorAll('[data-revisit]').forEach(b=>b.onclick=()=>{beginTrail(state,b.dataset.revisit,true);save();activity=null;active=null;screen='';navigate(`#checkin/${b.dataset.revisit}`);});
 document.querySelectorAll('[data-adventure]').forEach(b=>b.onclick=()=>navigate(`#adventure/${b.dataset.adventure}`));
 $('#begin-journey')?.addEventListener('click',beginJourney);
 $('#next-garden')?.addEventListener('click',()=>{const j=state.broad.journey;j.index++;if(j.index>=j.ids.length){j.active=false;save();navigate('#notes');}else{save();navigate(`#checkin/${j.ids[j.index]}`);}});
 document.querySelectorAll('[data-model-action]').forEach(b=>b.onclick=()=>{const input=$('#answer');if(input)active.input=input.value;const action=b.dataset.modelAction;if(action==='show-total')active.revealed=true;adjustModel(activity.q,active,action);active.modelUsed=true;if(activity.mode.startsWith('broad-'))earnPlanting(state,'help:model',null,'model');markExposure();syncDraft();render();const target=$(`[data-model-action="${action}"]`);if(target&&!target.disabled)target.focus();else focusElement('.picture-playground');});

 $('#remember')?.addEventListener('change',e=>{if(!e.target.checked){e.target.checked=persist;confirmGardenAction('Turn saving off for every explorer?','This removes every saved explorer, earlier shared save, backup and kept copy from this device. Current notebooks stay open only for this session. Switching saving back on cannot restore removed recovery copies. Switch to each explorer and download its notes, and download any kept copies first.',()=>{storageOK=explorerStore.setPersistence(false,state);persist=explorerStore.persist;},{confirmLabel:'Turn saving off',cancelLabel:'Keep saving',onClose:()=>$('#remember')?.focus()});}else{storageOK=explorerStore.setPersistence(true,state);persist=explorerStore.persist;render();$('#remember')?.focus();}});
 $('#begin-checkin')?.addEventListener('click',startCheckin);$('#begin-practice')?.addEventListener('click',startPractice);
 document.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{routeChoice=b.dataset.route;render();});
 document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{puzzleLevel=b.dataset.level;render();});
 document.querySelectorAll('[data-puzzle]').forEach(b=>b.onclick=()=>{activity={mode:'puzzle',q:puzzles.find(p=>p.id===b.dataset.puzzle)};active=blank();screen='activity';render();focusActivity();});
 $('#answer')?.addEventListener('input',e=>{active.input=e.target.value;active.error='';syncDraft();});
 document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{active.choice=Number(b.dataset.choice);active.error='';rerenderActivity();$(`[data-choice="${active.choice}"]`)?.focus();});
 $('#answer-form')?.addEventListener('submit',e=>{e.preventDefault();const q=activity.q;const value=q.kind==='choice'?active.choice:numericAnswer($('#answer').value);if(value===null){active.error=q.kind==='choice'?'Choose a number sentence to try.':'Write a whole number, or use “Skip for now.”';rerenderActivity();($('#answer')||$('[data-choice]'))?.focus();return;}active.attempts.push(value);if(activity.mode.startsWith('broad-')){const feedback=broadFeedback(q,value);if(feedback.misconception){active.misconceptions??=[];active.misconceptions.push({attempt:active.attempts.length,value,label:feedback.misconception});}}markExposure();active.input=q.kind==='number'?$('#answer').value:'';active.error='';syncDraft();render();focusElement('#activity-feedback');if(value!==q.answer)document.querySelector('#answer')?.select();});
 $('#hint')?.addEventListener('click',()=>{active.hinted=true;if(activity.mode.startsWith('broad-'))earnPlanting(state,'help:hint',null,'hint');markExposure();rerenderActivity();focusElement('.hint');});
 $('#show-array')?.addEventListener('click',()=>{active.hinted=true;active.showArray=true;if(activity.mode.startsWith('broad-')){active.modelUsed=true;earnPlanting(state,'help:model',null,'model');}markExposure();rerenderActivity();focusElement('.array, .fence-picture, .picture-playground');});
 $('#solution')?.addEventListener('click',()=>{active.revealed=true;markExposure();rerenderActivity();focusElement('.solution');});
 document.querySelectorAll('[data-method]').forEach(b=>b.onclick=()=>{active.method=b.dataset.method;syncDraft();render();$('#next')?.focus();});
 $('#next')?.addEventListener('click',()=>{if(active.method)record();});$('#skip')?.addEventListener('click',()=>record(true));
 $('#download')?.addEventListener('click',()=>{const report=notesReport(state);downloadText(JSON.stringify(report,null,2),`number-garden-notes-${explorerStore.active.symbol}-${new Date().toISOString().slice(0,10)}.json`);});
 $('#reset')?.addEventListener('click',showReset);
}
function exposeStoryFacts(node,except,target=state,qualifyPendingBramble=false,normalize=true){
 for(const pair of node.facts||[]){
  noteLegacyExposure(target,pair,{normalize});noteGardenFactExposure(target,pair,except,{normalize});
  if(qualifyPendingBramble)notePendingBrambleFactExposure(target,pair);
  target.exposures??=[];const key=`${pair[0]}x${pair[1]}`;if(!target.exposures.includes(key))target.exposures.push(key);
  const draft=target.baseline.draft,q=draft&&checkin.find(x=>x.id===draft.questionId),fact=q?.fact||(q&&[q.a,q.b]);
  if(fact&&fact.every(Number.isFinite)&&((fact[0]===pair[0]&&fact[1]===pair[1])||(fact[0]===pair[1]&&fact[1]===pair[0])))draft.exposed=true;
 }
}
function requestParis(destination,variant='auto',storyId=null){
 const options={destination,variant,storyId},v=currentVisit(state);
 if(v&&!v.finished){navigate(`#storm/choose/paris/${destination}/${variant}${storyId?`/${storyId}`:''}`);return;}
 if(startVisit(state,'paris',options)){save();navigate('#storm/play');}else {save();navigate('#paris');}
}
function requestFrench(destination,variant='auto',storyId=null){
 const v=currentVisit(state);
 if(v&&!v.finished){navigate(`#storm/choose/french/${destination}/${variant}${storyId?`/${storyId}`:''}`);return;}
 if(startVisit(state,'french',{destination,variant,storyId})){save();navigate('#storm/play');}else {save();navigate('#french');}
}
function requestPath(id){
 if(id==='french'){const active=currentVisit(state);navigate(active?.entrance==='french'&&!active.finished?'#storm/play':'#french');return;}
 if(!entranceById(id))return;
 const v=currentVisit(state);
 if(v&&!v.finished){navigate(v.entrance===id&&!(id==='paris'&&v.paris)?'#storm/play':`#storm/choose/${id}`);return;}
 if(startVisit(state,id)){save();navigate('#storm/play');}else {save();navigate(isFrenchParis({entrance:id})?'#french':id==='paris'?'#paris':'#storm');}
}
function finishStory(skip=false){
 if(!finishStoryNode(state,skip))return;
 save();render();main.focus();window.scrollTo(0,0);
}
function bindStory(){
 document.querySelectorAll('[data-start-path]').forEach(b=>b.onclick=ownHomeAction(b,()=>requestPath(b.dataset.startPath),{notebook:()=>state,explorerId:()=>explorerStore.active.id,isActive:()=>!choosingExplorer}));
 document.querySelectorAll('[data-french-destination]').forEach(b=>b.onclick=()=>{const place=b.dataset.frenchDestination,value=$(`#french-length-${place}`).value,story=$(`#french-story-${place}`).value;requestFrench(place,value==='auto'?'auto':Number(value),story==='auto'?null:story);});
 document.querySelectorAll('[data-paris-pack-story]').forEach(b=>b.onclick=()=>{const story=b.dataset.parisPackStory,value=$(`#paris-pack-length-${story}`).value;requestParis(b.dataset.parisPackPlace,value==='auto'?'auto':Number(value),story);});
 document.querySelectorAll('[data-paris-destination]').forEach(b=>b.onclick=()=>{const place=b.dataset.parisDestination,value=$(`#paris-length-${place}`).value;requestParis(place,value==='auto'?'auto':Number(value));});
 document.querySelectorAll('[data-new-visit]').forEach(b=>b.onclick=()=>{const options=b.dataset.parisPlace?{destination:b.dataset.parisPlace,variant:b.dataset.parisVariant==='auto'?'auto':Number(b.dataset.parisVariant),storyId:b.dataset.parisStory||null}:undefined;if(startVisit(state,b.dataset.newVisit,options)){save();navigate('#storm/play');}else if(isParisReadingVisit({entrance:b.dataset.newVisit})){save();navigate(isFrenchParis({entrance:b.dataset.newVisit})?'#french':'#paris');}});
 document.querySelectorAll('[data-paris-fresh-start]').forEach(b=>b.onclick=()=>{const old=currentVisit(state),french=isFrenchParis(old),p=french?old?.french:old?.paris,options=p?.destination?{destination:p.destination,variant:[1,2,3].includes(p.variant)?p.variant:'auto',storyId:p.storyId||null}:undefined;if(startVisit(state,old.entrance,options)){save();navigate('#storm/play');}else {save();navigate(french?'#french':'#paris');}});
 document.querySelectorAll('[data-resume-visit]').forEach(b=>b.onclick=()=>{if(resumeVisit(state,b.dataset.resumeVisit)){save();navigate(currentVisit(state).finished?'#storm/end':'#storm/play');}});
 document.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>{if(guides.some(g=>g.id===b.dataset.guide)){state.garden.guide=b.dataset.guide;save();render();$(`[data-guide="${state.garden.guide}"]`).focus();}});
 document.querySelectorAll('[data-avatar]').forEach(b=>b.onclick=()=>{if(b.isConnected&&!b.disabled&&avatars.some(a=>a.id===b.dataset.avatar)&&!explorerStore.explorers.some(p=>p.id!==explorerStore.active.id&&p.avatar===b.dataset.avatar&&p.color===explorerStore.active.color&&p.symbol===explorerStore.active.symbol)){state.garden.avatar=b.dataset.avatar;save();render();$(`[data-avatar="${state.garden.avatar}"]`).focus();}});
 const d=currentVisit(state)?.finished?null:storyDraft(state);
 document.querySelectorAll('[data-story-audio]').forEach(b=>b.addEventListener('click',()=>{if(useStoryReadingTool(state,'audio')){save();const note=$('#reading-support-note');if(note)note.textContent='You can listen, pause, and read the passage again.';}}));
 document.querySelectorAll('[data-story-reading-tool]').forEach(b=>b.onclick=()=>{const action=b.dataset.storyReadingTool;if(!useStoryReadingTool(state,action))return;save();render();const index=storyDraft(state).readingTools.focus;focusElement(index===null?'#reading-passage-title':`#reading-line-${index}`);});
 $('#story-help')?.addEventListener('click',()=>{const h=openStoryHelp(state);if(h)exposeStoryFacts(h);save();render();main.focus();window.scrollTo(0,0);});
 const visit=currentVisit(state),hx=d?.helper,h=visit&&(isParisReadingVisit(visit)?parisHelper(visit,visit.node):helpers[visit.node]);
 const helpRender=selector=>{save();render();if(selector)focusElement(selector);};
 $('#help-answer')?.addEventListener('input',e=>{hx.input=e.target.value;hx.error='';save();});
 document.querySelectorAll('[data-help-choice]').forEach(b=>b.onclick=()=>{hx.choice=Number(b.dataset.helpChoice);hx.error='';helpRender(`[data-help-choice="${hx.choice}"]`);});
 document.querySelectorAll('[data-help-spot]').forEach(b=>b.onclick=()=>{hx.modelUsed=true;hx.spotlight=Number(b.dataset.helpSpot);helpRender(`[data-help-spot="${hx.spotlight}"]`);});
 $('#help-step')?.addEventListener('click',()=>{hx.modelUsed=true;hx.steps=Math.min(helperLimit(h),hx.steps+1);helpRender('.model-readout');});
 $('#help-recount')?.addEventListener('click',()=>{hx.steps=0;helpRender('.model-readout');});
 $('#help-answer-form')?.addEventListener('submit',e=>{e.preventDefault();const value=h.kind==='choice'?hx.choice:numericAnswer($('#help-answer').value);if(value===null){hx.error='Choose an idea or write a whole number. You can also return without answering.';helpRender('#help-error');return;}submitStoryHelp(state,value);helpRender('#help-feedback');});
 $('#help-explain')?.addEventListener('click',()=>{hx.revealed=true;helpRender('.solution');});
 $('#help-return')?.addEventListener('click',()=>{hx.open=false;helpRender('#story-help');});
 $('#help-skip')?.addEventListener('click',()=>{hx.open=false;finishStory(true);});
 const changeOrder=(action,index)=>{
  const visit=currentVisit(state),node=visit&&(isParisReadingVisit(visit)?parisNode(visit,visit.node):storyNodes[visit.node]),old=storyDraft(state)?.order||[],removed=action==='remove'?old[index]:null;
  if(!editStoryOrder(state,action,index))return;save();render();
  const order=storyDraft(state).order;
  focusElement(order.length===3?'#order-submit':`[data-order-add="${removed??node.displayOrder.find(i=>!order.includes(i))}"]`);
 };
 document.querySelectorAll('[data-order-add]').forEach(b=>b.onclick=()=>changeOrder('add',Number(b.dataset.orderAdd)));
 document.querySelectorAll('[data-order-remove]').forEach(b=>b.onclick=()=>changeOrder('remove',Number(b.dataset.orderRemove)));
 $('#order-clear')?.addEventListener('click',()=>changeOrder('clear'));
 $('#story-answer')?.addEventListener('input',e=>{d.input=e.target.value;d.error='';save();});
 document.querySelectorAll('[data-story-choice]').forEach(b=>b.onclick=()=>{d.choice=Number(b.dataset.storyChoice);d.error='';save();render();$(`[data-story-choice="${d.choice}"]`).focus();});
 $('#story-answer-form')?.addEventListener('submit',e=>{e.preventDefault();const visit=currentVisit(state),n=isParisReadingVisit(visit)?parisNode(visit,visit.node):storyNodes[visit.node];if(n.kind==='order'){if(orderValue(d.order)===null){d.error='Place all three cards before trying this order.';save();render();focusElement('#story-error');return;}submitStoryOrder(state);save();render();focusElement('#story-feedback');return;}const value=n.kind==='choice'?d.choice:numericAnswer($('#story-answer').value);if(value===null){d.error=n.kind==='choice'?'Choose an idea to try, or use “Skip for now.”':'Write a whole number, or use “Skip for now.”';save();render();($('#story-answer')||$('[data-story-choice]')).focus();return;}submitStory(state,value);save();render();focusElement('#story-feedback');});
 $('#story-hint')?.addEventListener('click',()=>{d.hinted=true;save();render();focusElement('.hint');});
 $('#story-explain')?.addEventListener('click',()=>{d.revealed=true;save();render();focusElement('.solution');});
 document.querySelectorAll('[data-story-method]').forEach(b=>b.onclick=()=>{d.method=b.dataset.storyMethod;save();render();$('#story-next')?.focus();});
 document.querySelectorAll('[data-reading]').forEach(b=>b.onclick=()=>{d.reading=b.dataset.reading;save();render();$(`[data-reading="${d.reading}"]`).focus();});
 document.querySelectorAll('[data-design]').forEach(b=>b.onclick=()=>{d.designChoice=b.dataset.design;save();render();$(`[data-design="${d.designChoice}"]`).focus();});
 $('#story-next')?.addEventListener('click',()=>finishStory());
 $('#story-skip')?.addEventListener('click',()=>finishStory(true));
 $('#story-project-next')?.addEventListener('click',()=>finishStory());
}
function renderPuzzleEnd(q,o){main.innerHTML=`${heading('An idea to keep.','You made room for a little wondering.')}<section class="summary-callout"><h2>${esc(q.title)}</h2><p>${esc(describe(o))}. ${o.status==='skipped'?'You can return to this puzzle whenever you like.':esc(q.talk)}</p><div class="summary-links"><a href="#puzzles" class="primary">Choose another puzzle</a><a href="#home" class="secondary">Back to the garden</a></div></section>`;main.focus();}
 function showReset(){const d=document.createElement('dialog');d.setAttribute('aria-label','Start with a fresh page?');d.innerHTML=`<div class="dialog-content"><h2 tabindex="-1" autofocus>Start with a fresh page?</h2><p>This clears this explorer’s garden, café, stories, practice, guide, voice and style choices, and notes, including its backups and kept original copies. The picture in the explorer picker, other explorers and earlier shared saves stay.</p><p>Choose <strong>Download our notes</strong> for the current notebook first. In <strong>Saved copies on this device</strong>, use <strong>Download the kept copy</strong> for each original or backup belonging to this explorer that you want to keep.</p><p>A notes download does not include those recovery copies. Downloaded files are unaffected.</p><div class="dialog-actions"><button class="secondary" id="cancel-reset">Keep our progress</button><button class="primary danger" id="confirm-reset">Clear progress</button></div></div>`;document.body.append(d);d.showModal();d.querySelector('#cancel-reset').onclick=()=>d.close();d.querySelector('#confirm-reset').onclick=()=>{stopBell('reset');resetMessageView();resetMillEnergy();resetQuestionBench();resetActSixView();resetCellStudio();resetEvidenceVoiceModes();resetLivingLayers();resetLensBench();resetLiftYard();resetSoundWindow();resetSwitchTable();resetWaterPhase();resetDiffusionTray();resetFerryVisit();resetHingeVisit();resetMapReading();resetCopyFrame();resetRibbonMeasures();resetSameGround();resetCommonCuts();resetJoinPieces();resetMirrorPaths();resetPoemLines();resetUpstreamView();resetFieldStripsView();resetGapLineView();resetRodTrayView();resetRatioBarsView();resetMixingTableView();resetFeedingBoardView();resetCafeTouchView();resetSpeechPreferences();resetEvidenceShelf();resetGatheringBudget();resetPortionsSession();resetFossilSession();state=explorerStore.clearActive();ensurePlantings(state);ensureBroad(state);ensureGarden(state);ensureCafe(state);ensureScience(state);ensureFacts(state);ensureForage(state);ensureWorkshop(state);ensurePostOffice(state);practiceSession=null;activity=null;active=null;screen='';save();d.close();navigate('#home');};d.addEventListener('close',()=>d.remove());}
 document.addEventListener('click',event=>{const a=event.target.closest('a[href^="#"]');if(a?.getAttribute('href')==='#main'){event.preventDefault();main.focus();return;}if(a&&a.getAttribute('href')===location.hash){event.preventDefault();if(location.hash==='#numbers/return/ledger')resetRemains();if(activity)syncDraft();screen='';activity=null;active=null;noteInstructionArrival();render();if(!focusExploreStart())main.focus();window.scrollTo(0,0);}});
 window.addEventListener('hashchange',event=>{if(guardEvidenceNavigation()||guardMessageNavigation()||guardSeedExchangeNavigation()||guardParcelLabelsNavigation()||guardMapReadingNavigation())return;if(event.oldURL&&new URL(event.oldURL).hash==='#library/beat'&&location.hash!=='#library/beat')resetBeatBenchView();if(event.oldURL&&new URL(event.oldURL).hash==='#library/long-words'&&location.hash!=='#library/long-words')resetLongWordView();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#science/ice'&&new URL(event.newURL).hash!=='#science/ice')resetWaterPhase();resetDiffusionTray();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#post/ferry'&&new URL(event.newURL).hash!=='#post/ferry')resetFerryVisit();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#workshop/hinge'&&new URL(event.newURL).hash!=='#workshop/hinge')resetHingeVisit();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#workshop/old-map'&&new URL(event.newURL).hash!=='#workshop/old-map')resetMapReading();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#workshop/copy-frame'&&new URL(event.newURL).hash!=='#workshop/copy-frame')resetCopyFrame();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#workshop/ribbon-measures'&&new URL(event.newURL).hash!=='#workshop/ribbon-measures')resetRibbonMeasures();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#workshop/same-ground'&&new URL(event.newURL).hash!=='#workshop/same-ground')resetSameGround();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#workshop/common-cuts'&&new URL(event.newURL).hash!=='#workshop/common-cuts')resetCommonCuts();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#workshop/join-pieces'&&new URL(event.newURL).hash!=='#workshop/join-pieces')resetJoinPieces();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#loft/mirrors'&&new URL(event.newURL).hash!=='#loft/mirrors')resetMirrorPaths();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#loft/lines'&&new URL(event.newURL).hash!=='#loft/lines')resetPoemLines();if(guardTimingNavigation()||guardLedgerNavigation()||guardRiverNavigation()||guardSorterNavigation()||guardRecordNavigation()||guardEqualityNavigation()||guardWaterNavigation())return;if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#arrive'&&new URL(event.newURL).hash!=='#arrive')resetArrivalVisit();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#begin'&&new URL(event.newURL).hash!=='#begin')resetStartingFlow();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#cafe/units'&&new URL(event.newURL).hash!=='#cafe/units')resetUnits();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#loft/shadows'&&new URL(event.newURL).hash!=='#loft/shadows')resetShadow();if(event.oldURL&&event.newURL&&new URL(event.oldURL).hash==='#workshop/scale'&&new URL(event.newURL).hash!=='#workshop/scale')resetScaleSession();cancelProgressImport(false);if(activity)syncDraft();screen='';activity=null;active=null;noteInstructionArrival();render();if(!focusExploreStart())main.focus();window.scrollTo(0,0);});
 $('#privacy-button').onclick=()=>$('#about-dialog').showModal();
noteInstructionArrival();
 render();
 focusExploreStart();

// Films play once per explorer: the storm film on a first visit, and a short film at three story endings.
// Watching one is not learning evidence.
const FILMS={
 welcome:{src:'./storm-intro.html',title:'After the Storm introductory film',heading:'Before we begin…',skip:'Skip to the garden',note:'Neighbors shelter from the storm, a snail is rescued and a sparrow waits as lightning and three thunder beats pass. The sky clears, a letter arrives, and First Morning begins. Sound is optional. To replay it, open Choose how to begin on the home page and choose Watch the storm pass.'},
 paris:{src:'./paris-film.html',title:'A Postcard Home: the Paris postcard film',heading:'A postcard home',skip:'Skip the film',note:'Pip and Dot fly the Paris postcard home. Sound is optional. You can watch it again from the story ending.'},
 cafe:{src:'./cafe-film.html',title:'Welcome Back, Neighbors: the café supper film',heading:'The welcome-back supper',skip:'Skip the film',note:'Six tables, six lanterns. Sound is optional. You can watch it again from the café goal.'},
 bramble:{src:'./bramble-film.html',title:'Through the Ribbon Gate: Bramble’s film',heading:'Through the ribbon gate',skip:'Skip the film',note:'A story example: Bramble ties three bundles of four ribbons. Your own work stays in your notebook. Sound is optional.'}
};
function filmSeen(id){return id==='welcome'?state.garden?.welcomeFilmSeen===true:state.garden?.filmsSeen?.[id]===true;}
function markFilmSeen(id){if(!Object.hasOwn(state,'garden'))state.garden={};if(!state.garden||typeof state.garden!=='object'||Array.isArray(state.garden))return;if(id==='welcome')state.garden.welcomeFilmSeen=true;else{if(!state.garden.filmsSeen||typeof state.garden.filmsSeen!=='object'||Array.isArray(state.garden.filmsSeen))state.garden.filmsSeen={};state.garden.filmsSeen[id]=true;}save();}
function playFilm(id,{replay=false}={}){
 if(!Object.hasOwn(FILMS,id)||(!replay&&filmSeen(id))||document.querySelector('dialog[open]'))return false;
 const f=FILMS[id],returnFocus=document.activeElement,filmOwner=explorerStore.active.id,filmNotebook=state,filmRoute=location.hash;stopBell('film');stopSpeech();
 const dialog=document.createElement('dialog');dialog.className='welcome-film';dialog.setAttribute('aria-labelledby','welcome-film-title');
 dialog.innerHTML=`<div class="welcome-film-heading"><h2 id="welcome-film-title">${esc(f.heading)}</h2><button type="button" class="secondary" data-film-skip autofocus>${esc(f.skip)}</button></div><iframe title="${esc(f.title)}" src="${f.src}?autoplay=1&amp;embedded=1"></iframe><p class="tiny">${esc(f.note)}</p>`;
 document.body.append(dialog);
 const frame=dialog.querySelector('iframe');
 let exampleOffered=false;
 const finished=e=>{
  if(e.origin!==location.origin||e.source!==frame.contentWindow)return;
  if(e.data==='garden-film-finished')dialog.close();
  else if(id==='bramble'&&state===filmNotebook&&explorerStore.active.id===filmOwner&&location.hash===filmRoute&&!choosingExplorer&&e.data==='garden-film-example'&&!exampleOffered){exampleOffered=true;exposeStoryFacts({facts:[[3,4]]});save();}
 };
 dialog.querySelector('[data-film-skip]').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{window.removeEventListener('message',finished);frame.remove();dialog.remove();refreshKeeperVisibility(keeperFilmBlocked());if(choosingExplorer||state!==filmNotebook||explorerStore.active.id!==filmOwner||location.hash!==filmRoute)return;const next=endingFilm();if(id==='welcome'&&next&&!filmSeen(next)&&requestAutomaticFilm(next))return;const target=id==='welcome'?document.querySelector('[data-keeper-intro] [data-keeper-heading]'):id==='cafe'?document.querySelector('[data-keeper-invite] [data-keeper-heading]'):null;if(target&&!replay){target.focus();return;}if(returnFocus?.isConnected&&typeof returnFocus.focus==='function')returnFocus.focus();else main.focus();},{once:true});
 window.addEventListener('message',finished);
 dialog.showModal();refreshKeeperVisibility(true);
 markFilmSeen(id);return true;
}
// An explorer or route may change while a film is open. Queue only that current
// owner's still-eligible automatic film, so closing the older dialog cannot leave
// an unseen introduction hidden or move focus/credits to an unrelated owner.
function requestAutomaticFilm(id){
 const owner=explorerStore.active.id,book=state,route=location.hash;
 const eligible=()=>route.split('/')[0]!=='#atlas'&&!choosingExplorer&&state===book&&explorerStore.active.id===owner&&location.hash===route&&!filmSeen(id)&&(id==='welcome'?route!=='#arrive'&&!['#post/lost-and-found','#bac','#mercado','#almanac/sky','#library/beat','#library/long-words','#library/word-list','#library/copy','#library/endings','#library/spellings','#desk/writing','#desk/exchange','#words/endings','#words/props','#words/letterpress','#words/signs','#mill/energy','#workshop/fair','#workshop/lift','#studio/sound-window','#workshop/switch-table','#science/ice','#science/lens','#living/layers','#post/ferry','#workshop/hinge','#workshop/old-map','#workshop/copy-frame','#workshop/ribbon-measures','#workshop/design','#workshop/mending','#workshop/same-ground','#workshop/common-cuts','#workshop/join-pieces','#loft/mirrors','#loft/lines','#almanac/upstream-reply','#studio/field-strips','#desk/gaps','#desk/rods','#studio/mixing/bars','#studio/mixing','#living/who-eats','#studio/rhythm','#almanac/weather','#almanac/tallies'].includes(route)&&!arrivalSkipsWelcome(state):endingFilm()===id);
 if(!eligible())return false;
 const modal=document.querySelector('dialog[open]');if(modal){modal.addEventListener('close',()=>{if(eligible())requestAutomaticFilm(id);},{once:true});return false;}
 return playFilm(id);
}
// The story endings that earn a film: the Paris errand, the first café supper, and Bramble's gate.
function endingFilm(){
 if(choosingExplorer)return null;
 const [root,slug]=(location.hash||'#home').slice(1).split('/');
 if(root==='storm'&&['end','play'].includes(slug)){const v=currentVisit(state);if(v?.finished&&(v.entrance==='paris'||entranceById(v.entrance)?.language==='fr'))return 'paris';}
 if(root==='cafe'&&!['groups','sharing','recipes','batches','fractions','units'].includes(slug)){const goal=cafeSupper(state.cafe);if(goal.complete&&goal.round===1)return 'cafe';}
 if(root==='post'&&!['choose','groups','messages','letters','instructions','packing','codes','descriptions','register','ferry','manifest'].includes(slug)){const v=currentPostOffice(state);if(v&&!v.closed&&postOfficeView(v)==='bramble'&&['resolved','continued'].includes(v.rival?.phase))return 'bramble';}
 return null;
}
if(!choosingExplorer&&!['atlas','pathways','learn','journeys'].includes(location.hash.slice(1).split('/')[0])&&location.hash!=='#begin'&&location.hash!=='#arrive'&&location.hash!=='#cafe/units'&&location.hash!=='#loft/shadows'&&location.hash!=='#workshop/scale'&&!['#post/lost-and-found','#bac','#mercado','#almanac/sky','#library/beat','#library/long-words','#library/word-list','#library/copy','#library/endings','#library/spellings','#desk/writing','#desk/exchange','#words/endings','#words/props','#words/letterpress','#words/signs','#mill/energy','#workshop/fair','#workshop/lift','#studio/sound-window','#workshop/switch-table','#science/ice','#science/lens','#living/layers','#post/ferry','#workshop/hinge','#workshop/old-map','#workshop/copy-frame','#workshop/ribbon-measures','#workshop/design','#workshop/mending','#workshop/same-ground','#workshop/common-cuts','#workshop/join-pieces','#loft/mirrors','#loft/lines','#almanac/upstream-reply','#studio/field-strips','#desk/gaps','#desk/rods','#studio/mixing/bars','#studio/mixing','#post/codes','#post/descriptions','#post/register','#post/manifest','#living/who-eats','#science/water-shares','#studio/rhythm','#almanac/weather','#almanac/tallies'].includes(location.hash)&&!actThreeRoute(location.hash)&&!actFourRoute(location.hash)&&!actFiveRoute(location.hash)&&!actSixRoute(location.hash))requestAutomaticFilm('welcome');

// Loading this optional reference never re-renders an activity or changes a notebook.
void loadCurriculumMap();

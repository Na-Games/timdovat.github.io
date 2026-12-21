/*
 * i18n.js — 5 ngôn ngữ gốc. Mỗi khoá là một mảng theo thứ tự: [Anh, Việt, Hàn, Nhật, Trung].
 * Các ngôn ngữ thêm sau (Pháp, Đức, Tây Ban Nha...) nằm ở i18n-more.js, nạp qua SN.i18n.add().
 * Dùng: SN.t('levelN', {n: 3}); phần tử có data-i18n="khoá" được SN.i18n.apply() điền chữ.
 */
(function () {
  'use strict';
  const SN = (window.SN = window.SN || {});
  const LANGS = [
    { id: 'en', name: 'English' }, { id: 'vi', name: 'Tiếng Việt' }, { id: 'ko', name: '한국어' },
    { id: 'ja', name: '日本語' }, { id: 'zh', name: '中文' },
  ];
  const D = {
    r_musicden: ['Music lounge', 'Góc nhạc ấm áp', '음악 라운지', '音楽ラウンジ', '音乐客厅'],
    r_toyshop: ['Toy boutique', 'Tiệm đồ chơi', '장난감 가게', 'おもちゃ屋', '玩具小店'],
    r_cinema: ['Cozy cinema', 'Rạp phim nhỏ', '작은 영화관', '小さな映画館', '温馨影院'],
    r_giftroom: ['Gift workshop', 'Xưởng gói quà', '선물 공방', 'ギフト工房', '礼物工坊'],
    r_breakfast: ['Family kitchen', 'Bếp gia đình', '가족 주방', '家族のキッチン', '家庭厨房'],
    settingsObserve: ['Viewing help', 'Hỗ trợ quan sát', '보기 도움', '見やすさ', '视觉辅助'],
    assistShort: ['Soften covered items', 'Làm mờ đồ bị che', '가려진 물건 흐리게', '隠れた物をぼかす', '模糊被遮挡物品'],
    coveredStrengthShort: ['Blur strength', 'Độ mờ', '흐림 강도', 'ぼかしの強さ', '模糊强度'],
    tagline: ['Tidy up one cozy corner at a time', 'Dọn gọn từng góc nhỏ ấm áp', '아늑한 구석을 하나씩 정리해요', 'ほっこり空間をひとつずつお片づけ', '一点点整理温馨小角落'],
    loading: ['Loading…', 'Đang tải…', '불러오는 중…', '読み込み中…', '加载中…'],
    tip1: ['Items on top must be picked first.', 'Đồ nằm trên phải được lấy trước.', '위에 있는 물건부터 꺼내야 해요.', '上にある物から先に取ろう。', '要先拿走上面的物品。'],
    tip2: ['Fill a box to clear one item from the tray.', 'Đầy một hộp, khay chờ được dọn bớt một món.', '상자를 채우면 트레이에서 하나가 정리돼요.', '箱をいっぱいにするとトレーが1つ片づくよ。', '装满一箱,托盘会清掉一件。'],
    tip3: ['Drag sideways to explore. Pinch or scroll to zoom.', 'Kéo sang trái hoặc phải để khám phá. Chụm hai ngón hoặc lăn chuột để thu phóng.', '좌우로 끌어 탐색하고 두 손가락이나 스크롤로 확대하세요.', '左右にドラッグして探し、ピンチやスクロールで拡大できます。', '左右拖动探索，用双指或滚轮缩放。'],
    tip4: ['Finish fast to earn three stars.', 'Xong càng nhanh càng dễ được ba sao.', '빨리 끝내면 별 3개!', '早くクリアして★3つを目指そう。', '越快完成越容易拿三星。'],
    play: ['Play', 'Chơi', '플레이', 'プレイ', '开始'],
    levels: ['Levels', 'Cấp độ', '레벨', 'レベル', '关卡'],
    album: ['Album', 'Album', '앨범', 'アルバム', '相册'],
    levelN: ['Level {n}', 'Cấp {n}', '레벨 {n}', 'レベル {n}', '第 {n} 关'],
    isNew: ['New!', 'Mới!', 'NEW!', '新着!', '新!'],
    settings: ['Settings', 'Cài đặt', '설정', '設定', '设置'],
    music: ['Music', 'Nhạc nền', '음악', '音楽', '音乐'],
    sound: ['Sound', 'Âm thanh', '효과음', '効果音', '音效'],
    vibrate: ['Vibration', 'Rung', '진동', 'バイブ', '震动'],
    language: ['Language', 'Ngôn ngữ', '언어', '言語', '语言'],
    theme: ['Theme', 'Giao diện', '테마', 'テーマ', '主题'],
    assist: ['Dim covered items', 'Làm mờ đồ bị đè', '가려진 물건 흐리게', '隠れた物を暗くする', '压住的物品变暗'],
    coveredStrength: ['Covered item blur', 'Mức làm mờ đồ bên dưới', '가려진 물건 흐림 강도', '隠れた物のぼかし', '下层物品模糊程度'],
    showTimer: ['Show timer', 'Hiện đồng hồ', '타이머 표시', 'タイマーを表示', '显示计时'],
    calm: ['Fewer effects', 'Giảm hiệu ứng', '효과 줄이기', '演出を減らす', '减少特效'],
    bigItems: ['Larger items in the tray', 'Phóng to đồ trong khay chờ', '대기 트레이 물건 확대', '待機トレーのアイテムを拡大', '放大托盘中的物品'],
    bigItemsDetail: ['Makes waiting items easier to see. The number of slots stays the same.', 'Hình đồ trong khay dễ nhìn hơn. Số ô khay vẫn như cũ.', '대기 중인 물건을 더 쉽게 볼 수 있어요. 칸 수는 그대로예요.', '待機中のアイテムが見やすくなります。マスの数はそのままです。', '让等待中的物品更容易看清，托盘格数不变。'],
    howTo: ['How to play', 'Cách chơi', '게임 방법', '遊び方', '玩法说明'],
    reset: ['Reset progress', 'Xóa tiến trình', '진행 초기화', 'データ初期化', '重置进度'],
    resetAsk: ['Erase all progress and start over?', 'Xóa toàn bộ tiến trình và chơi lại từ đầu?', '모든 진행 상황을 지우고 처음부터 시작할까요?', 'すべての進行状況を消して最初から始めますか?', '清除全部进度并重新开始?'],
    quitAsk: ['Leave this level? You will lose one heart.', 'Thoát màn này? Bạn sẽ mất 1 tim.', '이 레벨을 나갈까요? 하트 1개를 잃어요.', 'このレベルをやめますか? ハートを1つ失います。', '要离开本关吗?会失去 1 颗爱心。'],
    ok: ['OK', 'OK', '확인', 'OK', '好的'],
    yes: ['Yes', 'Đồng ý', '네', 'はい', '确定'],
    cancel: ['Cancel', 'Hủy', '취소', 'キャンセル', '取消'],
    home: ['Home', 'Trang chủ', '홈', 'ホーム', '主页'],
    retry: ['Retry', 'Chơi lại', '다시 하기', 'リトライ', '重试'],
    cont: ['Continue', 'Tiếp tục', '계속', 'つづける', '继续'],
    next: ['Next', 'Tiếp', '다음', '次へ', '下一页'],
    prev: ['Previous', 'Trước', '이전', '前へ', '上一页'],
    nextLevel: ['Next level', 'Màn kế', '다음 레벨', '次のレベル', '下一关'],
    locked: ['Locked', 'Đã khóa', '잠김', 'ロック中', '未解锁'],
    starRating: ['Star Rating', 'Xếp hạng sao', '별 등급', 'スター評価', '星级评定'],
    cleared: ['Level cleared', 'Hoàn thành màn', '레벨 클리어', 'クリア', '通关'],
    within: ['Clear within {t}', 'Xong trong {t}', '{t} 안에 클리어', '{t}以内にクリア', '{t} 内通关'],
    starNote: ['Each level has its own time goals. Earn up to 3 stars.', 'Mỗi màn có mốc thời gian riêng. Tối đa 3 sao.', '레벨마다 목표 시간이 달라요. 별은 최대 3개.', '目標タイムはレベルごとに違います。★は最大3つ。', '每关的时间目标不同,最多 3 星。'],
    win: ['All tidy!', 'Gọn gàng rồi!', '정리 끝!', 'お片づけ完了!', '整理完毕!'],
    time: ['Time', 'Thời gian', '시간', 'タイム', '用时'],
    best: ['Best', 'Kỷ lục', '최고 기록', 'ベスト', '最佳'],
    newBest: ['New record!', 'Kỷ lục mới!', '신기록!', '新記録!', '新纪录!'],
    reward: ['Reward', 'Thưởng', '보상', 'ごほうび', '奖励'],
    fail: ['Tray is full!', 'Khay đã đầy!', '트레이가 가득!', 'トレーがいっぱい!', '托盘满了!'],
    failDesc: ['There is no room left for stray items.', 'Không còn chỗ cho đồ lấy nhầm.', '잘못 고른 물건을 둘 자리가 없어요.', 'まちがえた物を置く場所がありません。', '没有地方放拿错的物品了。'],
    revive: ['Empty the tray', 'Dọn sạch khay', '트레이 비우기', 'トレーを空にする', '清空托盘'],
    noHearts: ['Out of hearts', 'Hết tim', '하트 부족', 'ハート切れ', '爱心不足'],
    noHeartsDesc: ['One heart comes back every 20 minutes.', 'Cứ 20 phút hồi 1 tim.', '20분마다 하트가 1개 회복돼요.', '20分ごとにハートが1つ回復します。', '每 20 分钟恢复 1 颗爱心。'],
    refill: ['Refill', 'Nạp đầy', '가득 채우기', '全回復', '补满'],
    full: ['Full', 'Đầy', '가득', '満タン', '已满'],
    hint: ['Hint', 'Gợi ý', '힌트', 'ヒント', '提示'],
    magnet: ['Magnet', 'Nam châm', '자석', 'マグネット', '磁铁'],
    undo: ['Undo', 'Hoàn tác', '되돌리기', '元に戻す', '撤销'],
    unlock: ['Unlock', 'Mở khóa', '잠금 해제', '解放', '解锁'],
    watchAd: ['Watch ad', 'Xem quảng cáo', '광고 보기', '広告を見る', '看广告'],
    free: ['Free', 'Miễn phí', '무료', '無料', '免费'],
    adOfferTtl: ['Get it free', 'Nhận miễn phí', '무료로 받기', '無料でゲット', '免费获取'],
    adFail: ['No reward yet. Watch the whole ad to earn it.', 'Chưa có thưởng. Hãy xem hết quảng cáo nhé.', '보상이 없어요. 광고를 끝까지 봐 주세요.', '報酬なし。広告を最後まで見てね。', '未获得奖励,请看完广告。'],
    adNotReady: ['The ad is still loading. Try again soon.', 'Quảng cáo đang tải, thử lại sau ít phút.', '광고를 불러오는 중이에요. 잠시 후 다시 시도해 주세요.', '広告を読み込み中です。少し後でもう一度。', '广告加载中,请稍后再试。'],
    freeCoins: ['Free coins', 'Xu miễn phí', '무료 코인', '無料コイン', '免费金币'],
    adLeft: ['{n} left today', 'Hôm nay còn {n} lượt', '오늘 {n}회 남음', '本日あと{n}回', '今日剩余 {n} 次'],
    adWait: ['Next one in {t}', 'Lượt tiếp theo sau {t}', '{t} 후 다시 가능', '次は{t}後', '{t} 后可再看'],
    noAds: ["No ads", "Xoá QC", "광고 제거", "広告なし", "去广告"],
    noAdsTitle: ["Remove ads", "Xoá quảng cáo", "광고 제거", "広告を削除", "移除广告"],
    noAdsBanner: ["No more banner at the bottom", "Không còn banner ở đáy màn hình", "하단 배너 광고 없음", "画面下のバナー広告が消えます", "底部不再显示横幅广告"],
    noAdsInter: ["No more full-screen ads between levels", "Không còn quảng cáo toàn màn hình giữa các màn", "레벨 사이 전면 광고 없음", "レベル間の全画面広告が消えます", "关卡之间不再弹出全屏广告"],
    noAdsReward: ["Reward videos stay: watch only when you want a gift", "Vẫn giữ video nhận thưởng: chỉ xem khi bạn muốn", "보상형 광고는 유지: 원할 때만 시청", "報酬動画は残ります（見たい時だけ）", "保留激励视频：想领奖励时才看"],
    noAdsOnce: ["One-time purchase, yours forever.", "Mua một lần, dùng mãi mãi.", "한 번 결제하면 영구 적용.", "一度の購入でずっと有効。", "一次购买，永久有效。"],
    buyFor: ["Buy for {p}", "Mua với giá {p}", "{p}에 구매", "{p}で購入", "{p} 购买"],
    restore: ["Restore purchase", "Khôi phục giao dịch", "구매 복원", "購入を復元", "恢复购买"],
    noAdsThanks: ["Ads removed. Thank you!", "Đã xoá quảng cáo. Cảm ơn bạn!", "광고가 제거되었습니다. 감사합니다!", "広告を削除しました。ありがとう！", "广告已移除，谢谢！"],
    restoreNone: ["No purchase found on this account.", "Tài khoản này chưa mua gói xoá quảng cáo.", "이 계정에는 구매 내역이 없습니다.", "このアカウントに購入履歴はありません。", "此账号没有购买记录。"],
    buyPending: ["Payment is processing. Ads will disappear once it completes.", "Đang xử lý thanh toán. Xong sẽ tự xoá quảng cáo.", "결제 처리 중입니다. 완료되면 광고가 사라집니다.", "決済処理中です。完了すると広告が消えます。", "付款处理中，完成后广告会消失。"],
    storeWait: ["Store is not ready yet. Try again shortly.", "Cửa hàng chưa sẵn sàng. Thử lại sau ít phút.", "스토어가 준비 중입니다. 잠시 후 다시 시도하세요.", "ストアの準備中です。少し後でお試しください。", "商店尚未准备好，请稍后再试。"],
    buyFail: ["Purchase failed. You were not charged.", "Mua không thành công. Bạn chưa bị trừ tiền.", "구매에 실패했습니다. 요금은 청구되지 않았습니다.", "購入できませんでした。請求はされていません。", "购买失败，未扣款。"],
    gift: ['Gift box', 'Hộp quà', '선물 상자', 'ギフトボックス', '礼盒'],
    giftDesc: ['Watch an ad to open it: coins, hints, undos, magnets and more!', 'Xem quảng cáo để mở: xu, gợi ý, hoàn tác, nam châm và nhiều quà khác!', '광고를 보고 열어요: 코인, 힌트, 되돌리기, 자석 등!', '広告を見て開けよう:コイン・ヒント・元に戻す・マグネットなど!', '看广告打开:金币、提示、撤销、磁铁等好礼!'],
    giftGot: ['You got', 'Bạn nhận được', '획득!', 'ゲット!', '获得'],
    giftOpen: ['Open', 'Mở quà', '열기', '開ける', '打开'],
    noCoins: ['Not enough coins', 'Không đủ xu', '코인이 부족해요', 'コインが足りません', '金币不足'],
    trayEmpty: ['The tray is empty', 'Khay đang trống', '트레이가 비어 있어요', 'トレーは空です', '托盘是空的'],
    noUse: ['Nothing to use it on right now', 'Lúc này chưa dùng được', '지금은 쓸 수 없어요', '今は使えません', '现在用不上'],
    trayWait: ['Wait for the new box!', 'Chờ hộp mới đã!', '새 상자를 기다려요!', '新しい箱を待って!', '等新箱子来!'],
    tut1: ['Each box takes one kind of item. Read the labels!', 'Mỗi hộp chỉ nhận một loại đồ. Hãy xem nhãn!', '상자마다 담는 물건이 정해져 있어요. 라벨을 확인!', '箱ごとに入れる物が決まっています。ラベルを見てね!', '每个箱子只收一类物品,先看标签!'],
    tut2: ['Tap a matching item to pack it.', 'Chạm vào món đúng loại để cất vào hộp.', '맞는 물건을 탭해서 담아요.', '合う物をタップして箱に入れよう。', '点击对应物品,把它装箱。'],
    tut3: ['This one is covered. Take the items on top first!', 'Món này đang bị đè. Hãy lấy đồ phía trên trước!', '다른 물건에 깔려 있어요. 위의 것부터!', '上に物がのっています。上から取ろう!', '它被压住了,先拿上面的!'],
    coveredItem: ['Take the top item first', 'Lấy món phía trên trước', '위에 있는 물건부터 꺼내세요', '上の物から取ってね', '请先拿走上面的物品'],
    tut4: ['Wrong items wait in the tray. Do not let it fill up!', 'Đồ lấy nhầm nằm ở khay chờ. Đừng để khay đầy!', '잘못 고른 물건은 트레이에서 대기해요. 가득 차면 안 돼요!', 'ちがう物はトレーで待機。いっぱいにしないで!', '拿错的会进托盘,别让它满了!'],
    tut5: ['Box packed! One stray item went back from the tray.', 'Đã đầy hộp! Khay chờ vừa được dọn bớt một món.', '상자 완성! 트레이에서 하나가 정리됐어요.', '箱が完成! トレーから1つ片づきました。', '箱子装满!托盘清掉了一件。'],
    skipTut: ['Skip tutorial', 'Bỏ qua hướng dẫn', '튜토리얼 건너뛰기', 'チュートリアルをスキップ', '跳过教程'],
    tapGo: ['Tap to continue', 'Chạm để tiếp tục', '탭해서 계속', 'タップで続ける', '点击继续'],
    p1: ['Nice!', 'Hay lắm!', '좋아요!', 'ナイス!', '不错!'],
    p2: ['Great!', 'Tuyệt!', '멋져요!', 'すごい!', '很棒!'],
    p3: ['Awesome!', 'Quá đỉnh!', '대단해요!', 'さいこう!', '太厉害了!'],
    p4: ['Perfect!', 'Hoàn hảo!', '완벽해요!', 'パーフェクト!', '完美!'],
    packed: ['Packed!', 'Đóng hộp!', '포장 완료!', '箱づめ完了!', '装好了!'],
    how1: ['Tap an item to send it to the box with the same label.', 'Chạm vào món đồ để đưa nó vào hộp có cùng nhãn.', '물건을 탭하면 같은 라벨의 상자로 들어가요.', '物をタップすると同じラベルの箱に入ります。', '点击物品,它会进入标签相同的箱子。'],
    how2: ['An item under other items cannot be taken. Clear the top first.', 'Món bị đồ khác đè lên thì không lấy được. Lấy đồ phía trên trước.', '다른 물건에 깔린 것은 못 꺼내요. 위부터 치우세요.', '他の物の下にある物は取れません。上から片づけよう。', '被压住的物品拿不了,先清掉上面的。'],
    how3: ['Items no box wants go to the tray. A full tray ends the level.', 'Món không hộp nào nhận sẽ vào khay chờ. Khay đầy là thua.', '받아 줄 상자가 없으면 트레이로 가요. 트레이가 가득 차면 실패!', '入る箱がない物はトレーへ。トレーがいっぱいになると失敗。', '没有箱子收的会进托盘,托盘满了就失败。'],
    how4: ['A new box collects matching items from the tray, and each packed box clears one more.', 'Hộp mới tự hút đồ cùng loại từ khay, và mỗi hộp đầy còn dọn thêm một món.', '새 상자는 트레이의 같은 물건을 가져가고, 상자를 채울 때마다 하나 더 정리돼요.', '新しい箱はトレーの同じ物を回収し、箱が完成するたびにもう1つ片づきます。', '新箱子会收走托盘里的同类物品,每装满一箱还会再清掉一件。'],
    how5: ['Hint shows a good move, Magnet pulls 3 items, Undo returns the last stray item.', 'Gợi ý chỉ nước đi, Nam châm hút 3 món, Hoàn tác trả lại món vừa lấy nhầm.', '힌트는 좋은 수를 알려 주고, 자석은 3개를 끌어오며, 되돌리기는 마지막 물건을 돌려놔요.', 'ヒントは次の一手、マグネットは3つ回収、元に戻すは最後の物を戻します。', '提示指出好的一步,磁铁吸走 3 件,撤销放回刚拿错的那件。'],
    how6: ['Pinch, scroll or drag to look closer at the pile.', 'Chụm ngón, lăn chuột hoặc kéo để nhìn kỹ đống đồ.', '핀치, 스크롤, 드래그로 가까이 볼 수 있어요.', 'ピンチ・スクロール・ドラッグで近くを見られます。', '捏合、滚轮或拖动可以看得更清楚。'],
    photoLocked: ['Clear level {n} to unlock this photo', 'Qua cấp {n} để mở ảnh này', '레벨 {n}을 클리어하면 열려요', 'レベル{n}クリアで解放', '通关第 {n} 关解锁这张照片'],
    th_mint: ['Mint', 'Bạc hà', '민트', 'ミント', '薄荷'],
    th_honey: ['Honey', 'Mật ong', '허니', 'ハニー', '蜂蜜'],
    th_sakura: ['Sakura', 'Hoa đào', '벚꽃', 'さくら', '樱花'],
    th_night: ['Night', 'Đêm', '밤', 'ナイト', '夜晚'],
    c_books: ['Books', 'Sách', '책', '本', '书本'],
    c_snacks: ['Snacks', 'Đồ ăn vặt', '간식', 'おやつ', '零食'],
    c_clothes: ['Clothes', 'Quần áo', '옷', '服', '衣物'],
    c_toys: ['Toys', 'Đồ chơi', '장난감', 'おもちゃ', '玩具'],
    c_gadgets: ['Gadgets', 'Đồ điện tử', '전자기기', 'ガジェット', '电子产品'],
    c_stationery: ['Stationery', 'Văn phòng phẩm', '문구', '文房具', '文具'],
    c_plants: ['Plants', 'Cây cảnh', '식물', '植物', '植物'],
    c_cups: ['Drinkware', 'Ly tách', '컵', 'カップ', '杯具'],
    c_photos: ['Photos', 'Ảnh', '사진', '写真', '照片'],
    c_hats: ['Hats', 'Mũ nón', '모자', '帽子', '帽子'],
    c_accs: ['Accessories', 'Phụ kiện', '소품', '小物', '配饰'],
    c_fruit: ['Fruit', 'Trái cây', '과일', 'フルーツ', '水果'],
    c_animals: ['Animals', 'Con vật', '동물', '動物', '动物'],
    c_shoes: ['Shoes', 'Giày dép', '신발', 'くつ', '鞋类'],
    c_vehicles: ['Vehicles', 'Xe cộ', '탈것', '乗りもの', '车辆'],
    c_linens: ['Linens', 'Chăn gối', '침구류', '布もの', '家纺'],
    c_furniture: ['Furniture', 'Nội thất', '가구', '家具', '家具'],
    c_homeware: ['Homeware', 'Đồ gia dụng', '생활용품', '生活用品', '家居用品'],
    c_care: ['Personal Care', 'Đồ cá nhân', '개인용품', '身の回り品', '个人用品'],
    c_tools: ['Tools', 'Dụng cụ', '도구', '工具', '工具'],
    c_sports: ['Sports', 'Thể thao', '스포츠', 'スポーツ', '运动用品'],
    c_vegetables: ['Vegetables', 'Rau củ', '채소', '野菜', '蔬菜'],
    c_food: ['Food', 'Thực phẩm', '음식', '食べ物', '食物'],
    c_drinks: ['Drinks', 'Đồ uống', '음료', '飲み物', '饮料'],
    c_music: ['Instruments', 'Nhạc cụ', '악기', '楽器', '乐器'],
    r_bathroom: ['Bathroom', 'Phòng tắm', '욕실', '浴室', '浴室'],
    r_beach: ['Beach', 'Bãi biển', '해변', 'ビーチ', '海滩'],
    r_musicroom: ['Music room', 'Phòng âm nhạc', '음악실', '音楽室', '音乐室'],
    r_cafe: ['Coffee shop', 'Quán cà phê', '카페', 'カフェ', '咖啡馆'],
    r_sewingroom: ['Sewing studio', 'Phòng may', '재봉실', '裁縫室', '缝纫室'],
    r_artroom: ['Art studio', 'Phòng vẽ', '미술실', 'アトリエ', '画室'],
    r_florist: ['Flower shop', 'Cửa hàng hoa', '꽃집', '花屋', '花店'],
    r_sportsroom: ['Sports room', 'Phòng thể thao', '운동실', 'スポーツ室', '运动室'],
    r_aquarium: ['Aquatic room', 'Phòng thủy sinh', '수족관 방', 'アクアリウム', '水族室'],
    r_study: ['Study Desk', 'Bàn học', '공부 책상', '勉強づくえ', '书桌'],
    r_bedroom: ['Sleepy Bedroom', 'Phòng ngủ', '포근한 침실', 'ねむねむ寝室', '卧室'],
    r_kitchen: ['Little Kitchen', 'Bếp nhỏ', '작은 부엌', '小さなキッチン', '小厨房'],
    r_playroom: ['Playroom', 'Phòng chơi', '놀이방', 'プレイルーム', '游戏房'],
    r_garden: ['Sunny Picnic', 'Dã ngoại nắng', '햇살 피크닉', 'ひだまりピクニック', '阳光野餐'],
    r_wardrobe: ['Wardrobe', 'Phòng thay đồ', '옷방', '衣装部屋', '衣帽间'],
    r_bakery: ['Corner Bakery', 'Tiệm bánh góc phố', '골목 빵집', '街角のパン屋', '街角面包房'],
    r_greenhouse: ['Greenhouse', 'Nhà kính', '온실', '温室', '温室花园'],
    r_garage: ['Little Garage', 'Gara nhỏ', '작은 차고', '小さなガレージ', '小车库'],
    r_library: ['Reading Room', 'Phòng đọc sách', '독서실', '読書室', '阅览室'],
    r_petroom: ['Pet Room', 'Phòng thú cưng', '반려동물 방', 'ペットのお部屋', '宠物小屋'],
    r_workshop: ['Craft Workshop', 'Xưởng thủ công', '공예 작업실', '手作り工房', '手工工坊'],
    r_studio: ['Creative Studio', 'Studio sáng tạo', '창작실', '創作スタジオ', '创作工作室'],
    r_laundry: ['Laundry Room', 'Phòng giặt', '세탁실', '洗濯室', '洗衣房'],
    r_market: ['Garden Market', 'Chợ vườn', '정원 시장', '庭のマルシェ', '花园集市'],
    r_campsite: ['Lakeside Camp', 'Trại ven hồ', '호숫가 캠핑장', '湖畔のキャンプ場', '湖畔营地'],
    ch1: ['First Steps', 'Những bước đầu', '첫걸음', 'はじめの一歩', '第一步'],
    ch2: ['Quiet Mornings', 'Sáng yên ả', '조용한 아침', '静かな朝', '安静的早晨'],
    ch3: ['Rainy Afternoon', 'Chiều mưa', '비 오는 오후', '雨の午後', '下雨的午后'],
    ch4: ['Weekend Mood', 'Cuối tuần', '주말 기분', '週末気分', '周末心情'],
    ch5: ['Golden Hour', 'Giờ vàng', '노을 시간', 'ゴールデンアワー', '黄金时刻'],
    ch6: ['Late Night Snack', 'Ăn khuya', '야식 시간', '夜食タイム', '深夜小食'],
    ch7: ['Spring Cleaning', 'Dọn nhà đón xuân', '봄맞이 대청소', '春の大そうじ', '春季大扫除'],
    ch8: ['Home Sweet Home', 'Tổ ấm', '즐거운 우리 집', 'いとしのわが家', '温馨的家'],
    ch9: ['Reading Nook', 'Góc đọc sách', '독서 공간', '読書のひととき', '阅读角'],
    ch10: ['Lemonade Stand', 'Quầy nước chanh', '레모네이드 가판대', 'レモネード屋さん', '柠檬水小摊'],
    ch11: ['Paper Workshop', 'Xưởng giấy màu', '종이 공방', '色紙の工房', '彩纸工坊'],
    ch12: ['Tea for Two', 'Tiệc trà hai người', '둘만의 티타임', 'ふたりのお茶会', '两人的茶会'],
    ch13: ['Sewing Basket', 'Giỏ đồ thêu', '바느질 바구니', '裁縫かご', '针线篮'],
    ch14: ['Toy Parade', 'Diễu hành đồ chơi', '장난감 퍼레이드', 'おもちゃの行進', '玩具游行'],
    ch15: ['Herb Garden', 'Vườn thảo mộc', '허브 정원', 'ハーブの庭', '香草花园'],
    ch16: ['Window Seat', 'Ghế bên cửa sổ', '창가 자리', '窓辺の席', '窗边座位'],
    ch17: ['Fruit Market', 'Chợ trái cây', '과일 시장', '果物市場', '水果集市'],
    ch18: ['Pillow Fort', 'Pháo đài gối', '베개 요새', 'まくらの砦', '枕头城堡'],
    ch19: ['Postcard Club', 'Hội những tấm bưu thiếp', '엽서 모임', '絵はがきクラブ', '明信片俱乐部'],
    ch20: ['Baking Day', 'Ngày làm bánh', '빵 굽는 날', 'お菓子を焼く日', '烘焙日'],
  };

  const CHAPTER_COUNT = 20;
  const ALBUM_SETTINGS = [
    null,
    ['Morning dew', 'Sương sớm', '아침 이슬', '朝露', '晨露'],
    ['Maple courtyard', 'Sân lá phong', '단풍 안뜰', 'カエデの中庭', '枫叶庭院'],
    ['Sea breeze', 'Gió biển', '바닷바람', '潮風', '海风'],
    ['Under lanterns', 'Dưới ánh đèn lồng', '등불 아래', 'ランタンの下', '灯笼下'],
    ['Peach skies', 'Trời màu đào', '복숭앗빛 하늘', '桃色の空', '蜜桃色天空'],
    ['Lavender lane', 'Lối oải hương', '라벤더 길', 'ラベンダーの小道', '薰衣草小径'],
    ['Snow at the door', 'Tuyết bên thềm', '문 앞의 눈', '戸口の雪', '门前雪'],
    ['Firefly evening', 'Đêm đom đóm', '반딧불이 저녁', '蛍の夕べ', '萤火之夜'],
    ['Cherry blossoms', 'Mùa hoa anh đào', '벚꽃 철', '桜の季節', '樱花季'],
    ['Rain on the roof', 'Mưa rơi trên mái', '지붕 위 빗소리', '屋根に降る雨', '屋顶雨声'],
    ['By the river', 'Bên dòng sông', '강가에서', '川のほとり', '河畔'],
    ['Moonlit rooftops', 'Mái nhà dưới trăng', '달빛 아래 지붕', '月明かりの屋根', '月下屋顶'],
    ['Long summer days', 'Những ngày hè dài', '긴 여름날', '長い夏の日', '悠长夏日'],
    ['Candlelight', 'Ánh nến', '촛불', 'ろうそくの灯り', '烛光'],
    ['Cloud garden', 'Vườn mây', '구름 정원', '雲の庭', '云间花园'],
    ['After the storm', 'Sau cơn giông', '폭풍이 지난 뒤', '嵐のあと', '风暴之后'],
  ];
  const ALBUM_ACCENTS = ['#b9dfcc', '#f2cf97', '#ccd8ef', '#efc6d6', '#e1d0ee', '#d4dfac'];

  // ngôn ngữ thêm sau: EXTRA[id] = { khoá: chữ }, EXTRA_ALBUM[id] = 16 tên bối cảnh album. Thiếu khoá nào thì dùng tiếng Anh.
  const EXTRA = {}, EXTRA_ALBUM = {};
  function add(id, name, dict, albumNames) {
    if (!LANGS.some((l) => l.id === id)) LANGS.push({ id, name });
    EXTRA[id] = dict; EXTRA_ALBUM[id] = albumNames || [];
  }
  let idx = 0, cur = 'en';
  function setLang(id) {
    const i = LANGS.findIndex((l) => l.id === id);
    idx = i < 0 ? 0 : i;
    cur = LANGS[idx].id;
    document.documentElement.lang = cur;
  }
  function t(key, vars) {
    const row = D[key], x = EXTRA[cur];
    let s = x ? x[key] || (row ? row[0] : key) : row ? row[idx] || row[0] : key;
    if (vars) for (const k in vars) s = s.replace('{' + k + '}', vars[k]);
    return s;
  }
  function apply(root) {
    (root || document).querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  }
  function albumChapter(page) {
    const chapter = page % CHAPTER_COUNT;
    const setting = Math.floor(page / CHAPTER_COUNT);
    const subtitle = ALBUM_SETTINGS[setting];
    const sub = subtitle && (EXTRA[cur] ? EXTRA_ALBUM[cur][setting - 1] || subtitle[0] : subtitle[idx] || subtitle[0]);
    const title = t('ch' + (chapter + 1)) + (sub ? ' · ' + sub : '');
    return { title, accent: ALBUM_ACCENTS[(chapter + setting) % ALBUM_ACCENTS.length] };
  }
  SN.i18n = { LANGS, setLang, t, apply, albumChapter, add, keys: D, extra: EXTRA, extraAlbum: EXTRA_ALBUM };
  SN.t = t;
})();

(function (global) {
  'use strict';

  const COMIC_CATEGORIES = [
    'Tất cả',
    'Kỹ năng & Bảo vệ bản thân',
    'Khoa học vui',
    'Đời sống học đường',
    'Sáng tác mới'
  ];

  const BUILT_IN_COMICS = [
    {
      id: 'built-in-hanh-trinh-lon-khon',
      title: 'Hành Trình Lớn Khôn & Bảo Vệ Bản Thân',
      category: 'Kỹ năng & Bảo vệ bản thân',
      author: '1TOPEDT - FIS HCMUS',
      description:
        'Bộ truyện tranh tương tác "Cơ thể của bạn - Quyền của bạn": giúp các bạn nhỏ nhận diện vùng riêng tư, phòng tránh cái bẫy nguy hiểm, giữ ranh giới lành mạnh và biết tìm kiếm người lớn tin cậy.',
      coverUrl: 'images/00-Bìa.png',
      pageUrls: [
        'images/01-Trang 1.png',
        'images/02-Trang 2.png',
        'images/03-Trang 3.png',
        'images/04-Trang 4.png',
        'images/05-Trang 5.png',
        'images/06-Trang 6.png',
        'images/07-Trang 7.png',
        'images/08-Trang 8.png',
        'images/09-Trang 9.png',
        'images/010-Trang 10.png',
        'images/011-Trang 11.png',
        'images/012-Trang 12.png',
        'images/013-Trang 13.png',
        'images/014-Trang 14.png',
        'images/015-Trang 15.png'
      ],
      isBuiltIn: true,
      quizzes: [
        {
          page: 3,
          question:
            'Theo "Quy tắc Đồ Bơi" và bài học ở Trang 3, nếu một người chỉ chạm vào vai, xoa đầu hoặc ôm eo nhưng em bỗng thấy rợn người, khó chịu thì em nên hiểu thế nào?',
          options: {
            A: 'Không sao cả vì đó không phải là vùng đồ bơi che kín.',
            B: 'Đó chính là hành vi xâm phạm, vì trực giác khó chịu là chuông báo động nhạy bén nhất của cơ thể.',
            C: 'Nên cố gắng nhịn cho lịch sự để không làm mất lòng người lớn.',
            D: 'Chỉ cần nhắc khéo trong im lặng và tự trách mình quá nhạy cảm.'
          },
          correct: 'B',
          explanation:
            'Quy tắc Đồ Bơi giúp em nhớ các vùng riêng tư bất khả xâm phạm. Tuy nhiên, bất kỳ sự đụng chạm nào ở bất cứ đâu trên cơ thể khiến em cảm thấy rợn người, khó chịu hay sợ hãi đều là dấu hiệu xâm phạm. Hãy tin vào trực giác của mình và nói "Không" ngay lập tức.'
        },
        {
          page: 6,
          question:
            'Trên đường đi học về, một người hàng xóm quen biết nhờ em mang túi đồ vào tận trong bếp tối để nhận riêng một hộp quà đẹp. Cách xử lý an toàn nhất như nhân vật An là gì?',
          options: {
            A: 'Đi vào cùng vì đó là hàng xóm quen biết chứ không phải người lạ.',
            B: 'Nhận hộp quà trước rồi nhanh chóng chạy vào bếp đặt đồ hộ.',
            C: 'Tuyệt đối không bước vào không gian kín một mình; đặt đồ ở ngoài nơi thoáng và báo đang có bạn đợi để rời đi.',
            D: 'Vào xem nhanh hộp quà rồi giữ bí mật với bố mẹ.'
          },
          correct: 'C',
          explanation:
            'Kẻ xấu thường lợi dụng lòng tốt, sự quen biết hoặc quà tặng để dụ trẻ em vào không gian kín, vắng vẻ. Nguyên tắc vàng là tuyệt đối không bước vào nơi kín đáo một mình với người khác dù là người quen; hãy luôn giữ vị trí ở nơi thông thoáng và tìm cớ rời đi ngay.'
        },
        {
          page: 9,
          question:
            'Khi một người bạn nói thích em nhưng lại giữ tay và ép buộc phải hôn để "chứng minh tình cảm", em nên lựa chọn cách ứng xử nào?',
          options: {
            A: 'Chiều theo ý bạn vì sợ nếu từ chối thì bạn sẽ giận và nghỉ chơi.',
            B: 'Cười gượng cho qua chuyện để không khí đỡ căng thẳng.',
            C: 'Giữ im lặng và tự chịu đựng một mình.',
            D: 'Từ chối thẳng thắn và khẳng định: yêu quý là tôn trọng ranh giới của nhau, không bao giờ là sự ép buộc.'
          },
          correct: 'D',
          explanation:
            'Trong bất kỳ mối quan hệ bạn bè hay tình cảm tuổi học trò nào, sự tôn trọng và đồng thuận luôn là điều bắt buộc. Người thực sự quý trọng em sẽ không bao giờ ép buộc em làm điều em chưa sẵn sàng hoặc thấy khó chịu.'
        },
        {
          page: 12,
          question:
            'Nếu không may bị xâm phạm, nhiều bạn nhỏ thường lo sợ "có phải lỗi tại mình mặc váy hay tại mình sơ ý không?". Điều quan trọng nhất em cần làm lúc đó là gì?',
          options: {
            A: 'Giấu kín chuyện vì sợ bị gia đình trách mắng hoặc bạn bè chê cười.',
            B: 'Tự dằn vặt bản thân và cố gắng quên đi.',
            C: 'Nhớ rằng nạn nhân hoàn toàn vô tội và dũng cảm kể ngay với người lớn tin cậy (bố mẹ, thầy cô) để được bảo vệ.',
            D: 'Chỉ nhắn tin tâm sự với người lạ trên mạng xã hội.'
          },
          correct: 'C',
          explanation:
            'Lỗi hoàn toàn thuộc về người thực hiện hành vi xâm phạm — không bao giờ là lỗi của nạn nhân dù mặc trang phục gì hay ở hoàn cảnh nào. Chia sẻ với người lớn tin cậy như cha mẹ, người thân hoặc thầy cô là bước quan trọng nhất để chấm dứt nguy hiểm và được bảo vệ kịp thời.'
        }
      ]
    }
  ];

  global.COMIC_CATEGORIES = COMIC_CATEGORIES;
  global.BUILT_IN_COMICS = BUILT_IN_COMICS;
})(window);

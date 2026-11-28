import os
from PIL import Image, ImageFont, ImageDraw

base_template = Image.open('temp_base_template.png').convert('RGB')
W, H = base_template.size

# Fonts
font_title = ImageFont.truetype('/Users/jj/Library/Fonts/Pretendard-Bold.otf', 68)
font_body = ImageFont.truetype('/Users/jj/Library/Fonts/Pretendard-Medium.otf', 45)
font_header_tag = ImageFont.truetype('/Users/jj/Library/Fonts/Pretendard-Medium.otf', 65)
font_header_right = ImageFont.truetype('/Users/jj/Library/Fonts/Pretendard-Bold.otf', 65)
font_bottom_tag = ImageFont.truetype('/Users/jj/Library/Fonts/Pretendard-Medium.otf', 65)
font_hanja_fallback = ImageFont.truetype('/System/Library/Fonts/AppleSDGothicNeo.ttc', 45)

BLUE = (54, 167, 242)

def draw_text_with_fallback(draw, xy, text, font_main, font_fallback, fill=(0, 0, 0)):
    x, y = xy
    for ch in text:
        if '\u4e00' <= ch <= '\u9fff':
            f = font_fallback
        else:
            f = font_main
        draw.text((x, y), ch, fill=fill, font=f)
        x += font_main.getlength(ch) if f == font_main else font_fallback.getlength(ch)


def wrap_words(text, font, max_width):
    lines = []
    for paragraph in text.split('\n'):
        if not paragraph.strip():
            continue
        words = paragraph.split(' ')
        cur = words[0]
        for w in words[1:]:
            test = cur + ' ' + w
            if font.getbbox(test)[2] - font.getbbox(test)[0] <= max_width:
                cur = test
            else:
                lines.append(cur)
                cur = w
        lines.append(cur)
    return lines

works_config = [
    {
        'id': '2',
        'out_name': 'pc_works_detail_2.png',
        'mobile_file': 'mobile works 3.png',
        'mockup_file': 'temp_mockup_works_2.png',
        'title': '지구를 위해 저속 구매해요! 저희가 충동 구매 방지턱이 될게요',
        'paragraphs': [
            '‘저속 구매는’ 모두가 더 빠르게, 더 편리하게 패스트 쇼핑을 외치는 세상에서, 앞만 보고 달리기 이전에 잠시 멈춰 서 슬로우 쇼핑을 말하고자 만든 단어입니다. SDGs 12번 목표인 ‘지속 가능한 소비와 생산’이라는 주제 하에, 기업이 비윤리적인 방식으로 소비를 조장하는 환경에 사용자가 무방비한 상태로 노출되지 않도록 만들겠다는 목표를 설정했습니다. 따라서 소비자가 충동 구매 위험 요소를 직접적으로 만나는 쇼핑몰 화면 내에서 변화를 일으키고자 확장 프로그램 프로젝트를 시작했습니다.',
            '프로젝트 팀장으로서 기획을 주도하고, 브랜드 에셋을 디자인한 후 AI 툴을 활용해 자산을 확장해나가는 과정으로 작업 효율화를 거쳤으며, 바이브 코딩으로 확장 프로그램과 퀴즈 게임 콘텐츠를 제작하고 배포했습니다. 쇼핑몰 곳곳에 ‘방지턱’ 기능을 하는 넛지 요소를 배치해 안전한 쇼핑 환경을 조성하고, 소비자가 자신의 선택을 한 번 더 확인한 후 신중하게 판단하도록 돕고자 하는 가치를 담아 만들었습니다. 한 끗의 도움으로 소비자의 능동적인 행동 변화를 유도하고 직관적인 시각 언어를 통해 부담 없는 메시지를 전달합니다. 복잡하거나 무거운 경고보다, 사용자가 쉽게 이해하고 자연스럽게 반응할 수 있는 저속 구매 경험을 지향합니다.'
        ],
        'header_right': ['캠페인 브랜드 프로그램', '디자인 및 바이브 코딩'],
        'header_tags': 'Interactive Content    Vibe Coding    Extension Deployment',
        'bottom_right': 'Figma    Antigravity    Chat GPT    Illustrator'
    },
    {
        'id': '3',
        'out_name': 'pc_works_detail_3.png',
        'mobile_file': 'mobile works 5.png',
        'mockup_file': 'temp_mockup_works_3.png',
        'title': '오트릿 프렌즈, 강진의 귀리밭에서 태어나 도시로 상경하기까지',
        'paragraphs': [
            '“강진에서 수확한 귀리로 간편 건강 식품을 만드는 오트릿의 뜻과 같이, 바쁘게 움직이는 도시 사람들의 일상에서 함께 살아가겠다는 목표를 품고 상경을 결심한 오트릿 삼형제가 있다! 강진의 귀리밭에서 태어나 사람들의 건강을 생각하는 마음 하나로 무모하게 상경한 그들의 이야기...”',
            'aT한국농수산식품유통공사, 농림축산식품부 주관 프로젝트에서 귀리 식품 기업의 브랜드 디자인 발전 과제를 수행하기 위해 귀리 캐릭터를 기획하고 디자인했습니다.',
            '팀장을 맡아 약 5-6개월의 기간 동안 기업과 주기적인 미팅을 통해 프로젝트를 진행했으며, 캐릭터 일러스트 및 스토리텔링, 디자인 통일성 유지 개발을 담당했습니다. 우수상(전체 2등)을 수상했으며 캐릭터 및 관련 상품의 디자인 등록을 완료했습니다.'
        ],
        'header_right': ['브랜드 캐릭터 디자인', '및 일러스트 상품 제작'],
        'header_tags': 'Character Design    Storytelling    Merchandising',
        'bottom_right': 'Illustrator    Procreate'
    },
    {
        'id': 'civic',
        'out_name': 'pc_works_detail_civic.png',
        'mobile_file': 'mobile works_civic.png',
        'mockup_file': 'temp_mockup_works_civic.png',
        'title': '눈에 바로 보이진 않지만 분명히 존재하는 네잎 클로버처럼,\n도시 곳곳에 존재하는 스펙트럼 장애인과 함께 살아가기 위해',
        'paragraphs': [
            '눈으로 비교적 원활하게 인지할 수 있는 신체 장애와 달리 비가시적인 자폐 스펙트럼 장애는 외형적으로 바로 드러나지 않기 때문에 일상 사회에서 오해가 발생하기 비교적 쉬운 환경에 노출되어 있습니다. 이처럼 비가시적인 장애를 가진 당사자가 자신의 소통 방식과 감각 특성을 주변 사람들에게 자발적으로 전달하는 안내 카드, 즉 도시 내 사회 구성원과의 ‘상호작용 안내 시스템’을 디자인하여 소통의 오해를 줄이고 포용적인 도시 환경을 조성하고자 합니다.',
            '럭키 클로버의 안내 카드는 단순한 시각적 표현을 넘어 ‘사회 구성원’으로서 자폐 스펙트럼 장애인과 비장애인 사이 이해와 상호작용 방식을 긍정적으로 변화시키는 도구로 작용합니다. 이 프로젝트는 장애를 구분하거나 낙인하는 것이 아닌, 자발적인 정보 제공과 더불어 함께 살아가는 도시에 ‘다양한 소통 방식’을 자연스럽게 전달하는 디자인 시스템입니다.'
        ],
        'header_right': ['공존하는 도시를 위한', '장애인 소통 안내 카드'],
        'header_tags': 'Branding    Civic Design',
        'bottom_right': 'Figma'
    },
    {
        'id': '4',
        'out_name': 'pc_works_detail_4.png',
        'mobile_file': 'mobile works 2.png',
        'mockup_file': 'temp_mockup_works_4.png',
        'title': '꽃의 이야기에 귀기울이는 태도로 책을 만듭니다',
        'paragraphs': [
            '꽃이 아름다워, 보이는 것 이상을 알고 싶다는 마음에 꽃말까지 들여다 보던 습관이 몸속 깊이 배어들었습니다. 지화책방은 저마다의 이야기가 담긴 책, 그리고 각기 다른 꽃말을 가진 꽃 사이의 공통점에서 착안한 브랜드입니다.',
            '지화(知花), ‘꽃을 알다’라는 뜻을 가진 지화책방이 꽃의 이야기에 귀기울이는 태도는 지화의 브랜드 상징이자 의미의 발견입니다. 이처럼 만물의 이야기를 꽃의 이야기와 함께 전하고자 하는 문학 독립 출판 브랜드입니다.',
            '꽃의 아름다운 모습에 향기가 더해져 더욱 아름답게 빛나는 것처럼, 지화책방의 출판물은 직접 창작한 글에 그림을 더하여 만들었습니다. 총합 500페이지 가량의 4권의 단행본을 집필과 그림, 인쇄까지 수행하면서 프로젝트 지구력을 기를 수 있었습니다.',
            '꽃의 이야기에 귀기울이듯 작은 것의 이야기에 귀기울이고자 하는 지화책방입니다. 보이는 것 너머의 향기까지 품을 수 있기를 바라는 마음으로 다가가겠습니다.'
        ],
        'header_right': ['출판 브랜드 디자인 및', '독립 출판물 글 · 그림 작가'],
        'header_tags': 'Book Design    Illustration    Storytelling',
        'bottom_right': 'InDesign    Illustrator    Procreate'
    },
    {
        'id': '5',
        'out_name': 'pc_works_detail_5.png',
        'mobile_file': 'mobile works 4.png',
        'mockup_file': 'temp_mockup_works_5.png',
        'title': '결제의 순간, 다정한 인사 한 마디로 달라지는 여행을 경험하세요',
        'paragraphs': [
            '‘건네다’라는 단어가 여행에서 쓰이는 두 역할에 착안하여 3종의 트래블 카드를 만들었습니다. 아프리카, 유럽, 아시아 20개국을 여행하면서 느낀 점은 ‘인사’의 중요성이었습니다. 현지에서 사람을 만날 때 웃으며 건네는 인사는 안전하고 즐거운 여행의 첫걸음입니다. 그리고 인사가 가장 자주 발생하는 경우는 선물 가게나 식당에서 카드를 건네는 순간이었습니다.',
            '카드를 ‘건네고’ 인사를 ‘건네는’ 것. 헬로 트래블 카드는 우리의 일상에서도 매일 일어나는 기본적인 행동이 여행지로 옮겨 갔을 때, 현지 언어를 적용하는 것만으로도 한 단계 즐거운 여행이 될 수 있다는 믿음에서 시작했습니다.',
            '헬로 트래블 카드는 사용자를 생각하는 것은 물론, 사용자가 여행지에서 만나는 모든 이들을 고려해서 만들었어요. 여행지에서 마음을 여는 가장 강한 열쇠, 현지의 언어로 인사를 건네며 기대 이상의 여행을 즐겨보세요.'
        ],
        'header_right': ['해외 여행 전용', '신용 카드 기획 및 디자인'],
        'header_tags': 'Copy Writing    Visual Design',
        'bottom_right': 'Figma    Illustrator'
    },
    {
        'id': '6',
        'out_name': 'pc_works_detail_6.png',
        'mobile_file': 'mobile works 6.png',
        'mockup_file': 'temp_mockup_works_6.png',
        'title': '사진과 그림',
        'paragraphs': [
            '대학 시절 동안 작업한 사진과 그림 몇 점을 실었습니다.'
        ],
        'header_right': ['사진과 그림'],
        'header_tags': 'Photography    Illustration',
        'bottom_right': 'Nikon Z5    Procreate'
    }
]

for cfg in works_config:
    img = base_template.copy()
    draw = ImageDraw.Draw(img)
    
    # 1. Mockup
    mockup = Image.open(cfg['mockup_file']).convert('RGB')
    if mockup.size != (3697, 2081):
        mockup = mockup.resize((3697, 2081), Image.LANCZOS)
    img.paste(mockup, (788, 1016))
    
    # 2. Header Logo: extract from mobile_file (x: 40..600, y: 150..550)
    mob = Image.open(cfg['mobile_file']).convert('RGB')
    mob_crop = mob.crop((35, 140, 750, 550))
    # find bbox of non-blue pixels
    pix = mob_crop.load()
    min_x, min_y, max_x, max_y = 9999, 9999, -1, -1
    for y in range(mob_crop.size[1]):
        for x in range(mob_crop.size[0]):
            r, g, b = pix[x, y]
            diff = abs(r - BLUE[0]) + abs(g - BLUE[1]) + abs(b - BLUE[2])
            if diff > 40:
                if x < min_x: min_x = x
                if y < min_y: min_y = y
                if x > max_x: max_x = x
                if y > max_y: max_y = y
    
    # Crop with small padding
    pad = 4
    min_x = max(0, min_x - pad)
    min_y = max(0, min_y - pad)
    max_x = min(mob_crop.size[0], max_x + pad)
    max_y = min(mob_crop.size[1], max_y + pad)
    
    logo_crop = mob_crop.crop((min_x, min_y, max_x, max_y))
    # Scale by 1.75
    scaled_w = int(logo_crop.size[0] * 1.75)
    scaled_h = int(logo_crop.size[1] * 1.75)
    scaled_logo = logo_crop.resize((scaled_w, scaled_h), Image.LANCZOS)
    
    # Place logo at x = 725, vertical center y = 670
    logo_y = int(670 - scaled_h / 2)
    img.paste(scaled_logo, (725, logo_y))
    
    # 3. Header Middle Tags
    logo_end_x = 725 + scaled_w
    tag_x = max(1593, logo_end_x + 100)
    draw.text((tag_x, 705), cfg['header_tags'], fill=(0, 0, 0), font=font_header_tag)
    
    # 4. Header Right Text (right-aligned to x = 5550)
    hr_lines = cfg['header_right']
    if len(hr_lines) == 1:
        bbox = font_header_right.getbbox(hr_lines[0])
        w = bbox[2] - bbox[0]
        draw.text((5550 - w, 705), hr_lines[0], fill=(0, 0, 0), font=font_header_right)
    else:
        bbox1 = font_header_right.getbbox(hr_lines[0])
        w1 = bbox1[2] - bbox1[0]
        draw.text((5550 - w1, 670), hr_lines[0], fill=(0, 0, 0), font=font_header_right)
        bbox2 = font_header_right.getbbox(hr_lines[1])
        w2 = bbox2[2] - bbox2[0]
        draw.text((5550 - w2, 750), hr_lines[1], fill=(0, 0, 0), font=font_header_right)
        
    # 5. Bottom Right Tags (right-aligned to x = 5550)
    br_bbox = font_bottom_tag.getbbox(cfg['bottom_right'])
    br_w = br_bbox[2] - br_bbox[0]
    draw.text((5550 - br_w, 3320), cfg['bottom_right'], fill=(0, 0, 0), font=font_bottom_tag)
    
    # 6. Right Card Text
    text_x = 4585
    cur_y = 1060
    
    # Title
    title_lines = wrap_words(cfg['title'], font_title, 870)
    for tl in title_lines:
        draw.text((text_x, cur_y), tl, fill=(0, 0, 0), font=font_title)
        cur_y += 85
    
    # Gap before body
    cur_y = max(1260, cur_y + 40)
    
    # Body paragraphs
    for p_idx, p in enumerate(cfg['paragraphs']):
        p_lines = wrap_words(p, font_body, 870)
        for pl in p_lines:
            draw_text_with_fallback(draw, (text_x, cur_y), pl, font_body, font_hanja_fallback)
            cur_y += 68
        # Paragraph gap
        cur_y += 65
        
    # Save output
    out_path = os.path.join('assets', cfg['out_name'])
    img.save(out_path)
    print(f"Generated {out_path} ({img.size})")

print("All PC detail screens generated!")
